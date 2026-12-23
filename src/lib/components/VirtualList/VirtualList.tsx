import type {
  ComponentPropsWithoutRef,
  CSSProperties,
  ReactNode,
  Ref,
} from 'react';

import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { css } from '@linaria/core';

import { connectResizeObserver } from '../../utils/connect-resize-observer';
import {
  readLogicalScrollLeft,
  writeLogicalScrollLeft,
} from '../../utils/scroll-offset';
import { useEndReached } from '../../utils/use-end-reached';

/* eslint-disable react-hooks/refs -- VirtualList keeps render-time layout
   caches (prefix sums, measured row/header heights) in refs for O(1) windowing;
   these are mutable measurement stores, never React state read for correctness. */

type VirtualListOrientation = 'vertical' | 'horizontal';

type VirtualListAlign = 'start' | 'center' | 'end' | 'auto';

type VirtualListHandle = {
  scrollToIndex: (index: number, align?: VirtualListAlign) => void;
};

type VirtualListGroup = {
  startIndex: number;
  key: string;
  render: () => ReactNode;
};

type VirtualListProps<T> = {
  items: T[];
  height: number;
  width?: number;
  itemHeight: number;
  estimatedItemHeight?: number;
  columns?: number;
  columnWidth?: number;
  orientation?: VirtualListOrientation;
  groups?: VirtualListGroup[];
  renderItem: (item: T, index: number) => ReactNode;
  overscan?: number;
  onEndReached?: () => void;
  endReachedThreshold?: number;
  reverse?: boolean;
  className?: string;
  ref?: Ref<VirtualListHandle>;
} & Omit<ComponentPropsWithoutRef<'div'>, 'children'>;

const container = css`
  overflow-y: auto;
  font-family: var(--haze-font-sans);
`;

const containerHorizontal = css`
  overflow-x: auto;
  overflow-y: hidden;
  font-family: var(--haze-font-sans);
`;

const viewport = css`
  position: relative;
  width: 100%;
`;

const viewportHorizontal = css`
  position: relative;
  height: 100%;
`;

const groupHeader = css`
  position: absolute;
  inset-inline: 0;
  z-index: var(--haze-z-local-1);
  box-sizing: border-box;
  background: var(--haze-color-bg);
  border-bottom: 1px solid var(--haze-color-border);
  padding: var(--haze-space-1) var(--haze-space-2);
`;

const groupHeaderHorizontal = css`
  position: absolute;
  inset-block: 0;
  z-index: var(--haze-z-local-1);
  box-sizing: border-box;
  background: var(--haze-color-bg);
  border-inline-end: 1px solid var(--haze-color-border);
  padding: var(--haze-space-2) var(--haze-space-1);
`;

function findStartIndex(
  prefix: Float64Array,
  length: number,
  offset: number,
): number {
  let lo = 0;
  let hi = length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if ((prefix[mid + 1] ?? 0) > offset) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}

function findEndIndex(
  prefix: Float64Array,
  length: number,
  offset: number,
): number {
  let lo = 0;
  let hi = length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if ((prefix[mid] ?? 0) >= offset) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}

function offsetAt(prefix: Float64Array, length: number, index: number): number {
  return prefix[Math.max(0, Math.min(length, index))] ?? 0;
}

function readScrollOffset(el: HTMLElement, axis: 'x' | 'y'): number {
  return axis === 'y' ? el.scrollTop : readLogicalScrollLeft(el);
}

function writeScrollOffset(
  el: HTMLElement,
  axis: 'x' | 'y',
  offset: number,
): void {
  if (axis === 'y') {
    el.scrollTop = offset;
    return;
  }
  writeLogicalScrollLeft(el, offset);
}

type PrefixCache = {
  items: unknown[];
  version: number;
  itemHeight: number;
  estimated: number | undefined;
  dynamic: boolean;
  units: number;
  sums: Float64Array;
};

export default function VirtualList<T>({
  items,
  height,
  width,
  itemHeight,
  estimatedItemHeight,
  columns,
  columnWidth,
  orientation = 'vertical',
  groups,
  renderItem,
  overscan = 5,
  onEndReached,
  endReachedThreshold,
  reverse = false,
  className,
  style,
  ref,
  ...rest
}: VirtualListProps<T>) {
  const horizontal = orientation === 'horizontal';
  const isGrid = !horizontal && columns !== undefined && columns > 1;
  const gridColumns = isGrid ? columns : 1;
  const cellWidth = columnWidth ?? itemHeight;

  useEffect(() => {
    if (horizontal && columns !== undefined && columns > 1) {
      console.error(
        "VirtualList: `columns` requires orientation='vertical' (the default); the horizontal list ignores it.",
      );
    }
  }, [horizontal, columns]);

  const isDynamic = estimatedItemHeight !== undefined;
  const hasGroups = groups !== undefined && groups.length > 0;
  const estimate = estimatedItemHeight ?? itemHeight;
  const unitCount = isGrid
    ? Math.ceil(items.length / gridColumns)
    : items.length;

  const [scrollMain, setScrollMain] = useState(0);
  const [scrollCross, setScrollCross] = useState(0);
  const [portWidth, setPortWidth] = useState(0);
  const [measureVersion, setMeasureVersion] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const atEndRef = useRef(true);
  const rowHeightsRef = useRef(new Map<number, number>());
  const headerHeightsRef = useRef(new Map<string, number>());
  const observerRef = useRef<ResizeObserver | null>(null);
  const portObserverRef = useRef<ResizeObserver | null>(null);
  const prefixCacheRef = useRef<PrefixCache | null>(null);

  const checkEndReached = useEndReached({
    ref: containerRef,
    onEndReached,
    threshold: endReachedThreshold ?? 200,
    contentUnits: items.length,
    axis: horizontal ? 'x' : 'y',
    fromStart: reverse,
    extentFallback: horizontal ? width : height,
    attach: false,
  });

  const handleScroll = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    setScrollMain(readScrollOffset(el, horizontal ? 'x' : 'y'));
    if (reverse) {
      if (horizontal) {
        const extent = el.clientWidth || width || 0;
        atEndRef.current =
          el.scrollWidth - readScrollOffset(el, 'x') - extent <= 1;
      } else {
        const viewport = el.clientHeight || height;
        atEndRef.current = el.scrollHeight - el.scrollTop - viewport <= 1;
      }
    }
    if (isGrid) setScrollCross(readScrollOffset(el, 'x'));
    checkEndReached();
  }, [horizontal, reverse, height, width, isGrid, checkEndReached]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    el.addEventListener('scroll', handleScroll, { passive: true });
    return () => el.removeEventListener('scroll', handleScroll);
  }, [handleScroll]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || !reverse) return;
    if (!atEndRef.current) return;
    if (horizontal) {
      const extent = el.clientWidth || width || 0;
      writeScrollOffset(el, 'x', Math.max(0, el.scrollWidth - extent));
    } else {
      const viewport = el.clientHeight || height;
      el.scrollTop = Math.max(0, el.scrollHeight - viewport);
    }
    setScrollMain(readScrollOffset(el, horizontal ? 'x' : 'y'));
    checkEndReached();
  }, [reverse, horizontal, width, items, measureVersion, height, checkEndReached]);

  useEffect(() => {
    if (!horizontal && !isGrid) return;
    const el = containerRef.current;
    if (!el) return;
    const update = () => setPortWidth(el.clientWidth);
    update();
    connectResizeObserver({
      observerRef: portObserverRef,
      node: el,
      box: 'content-box',
      enabled: true,
      onEntry: update,
    });
    const observer = portObserverRef.current;
    return () => observer?.disconnect();
  }, [horizontal, isGrid]);

  const prefix = (() => {
    const cache = prefixCacheRef.current;
    if (
      cache?.items === items &&
      cache.version === measureVersion &&
      cache.itemHeight === itemHeight &&
      cache.estimated === estimatedItemHeight &&
      cache.dynamic === isDynamic &&
      cache.units === unitCount
    ) {
      return cache.sums;
    }
    const sums = new Float64Array(unitCount + 1);
    for (let i = 0; i < unitCount; i++) {
      sums[i + 1] =
        (sums[i] ?? 0) +
        (isDynamic ? rowHeightsRef.current.get(i) ?? estimate : itemHeight);
    }
    prefixCacheRef.current = {
      items,
      version: measureVersion,
      itemHeight,
      estimated: estimatedItemHeight,
      dynamic: isDynamic,
      units: unitCount,
      sums,
    };
    return sums;
  })();

  const totalMain = prefix[unitCount] ?? 0;
  const mainExtent = horizontal ? portWidth || width || 0 : height;
  const windowOffset = reverse
    ? Math.max(0, totalMain - mainExtent - scrollMain)
    : scrollMain;
  const startIndex = Math.max(
    0,
    findStartIndex(prefix, unitCount, windowOffset) - overscan,
  );
  const endIndex = Math.min(
    unitCount,
    findEndIndex(prefix, unitCount, windowOffset + mainExtent) + overscan,
  );

  const totalCross = gridColumns * cellWidth;
  const colStartIndex = isGrid
    ? Math.max(0, Math.floor(scrollCross / cellWidth) - overscan)
    : 0;
  const colEndIndex = isGrid
    ? portWidth > 0
      ? Math.min(
          gridColumns,
          Math.ceil((scrollCross + portWidth) / cellWidth) + overscan,
        )
      : gridColumns
    : 0;

  useEffect(() => {
    const heights = rowHeightsRef.current;
    for (const index of heights.keys()) {
      if (index >= unitCount) heights.delete(index);
    }
  }, [unitCount]);

  useEffect(() => {
    if (!groups) return;
    const heights = headerHeightsRef.current;
    const keys = new Set(groups.map((group) => group.key));
    for (const key of heights.keys()) {
      if (!keys.has(key)) heights.delete(key);
    }
  }, [groups]);

  useEffect(() => {
    if (!isDynamic && !hasGroups) return;
    const observer = new ResizeObserver((entries) => {
      let changed = false;
      for (const entry of entries) {
        const target = entry.target as HTMLElement;
        const { index, groupKey } = target.dataset;
        const rect = target.getBoundingClientRect();
        const measured = horizontal ? rect.width : rect.height;
        if (index !== undefined) {
          const unitIndex = Number(index);
          if (rowHeightsRef.current.get(unitIndex) !== measured) {
            rowHeightsRef.current.set(unitIndex, measured);
            changed = true;
          }
        } else if (
          groupKey !== undefined &&
          headerHeightsRef.current.get(groupKey) !== measured
        ) {
          headerHeightsRef.current.set(groupKey, measured);
          changed = true;
        }
      }
      if (changed) setMeasureVersion((version) => version + 1);
    });
    observerRef.current = observer;
    return () => {
      observerRef.current = null;
      observer.disconnect();
    };
  }, [isDynamic, hasGroups, horizontal]);

  useEffect(() => {
    const observer = observerRef.current;
    const root = containerRef.current;
    if (!observer || !root) return;
    root
      .querySelectorAll<HTMLElement>('[data-index], [data-group-key]')
      .forEach((el) => {
        observer.observe(el);
      });
  }, [startIndex, endIndex, measureVersion, groups, isDynamic, hasGroups]);

  const headerViews = (() => {
    if (!groups) return null;
    const viewFar = windowOffset + mainExtent;
    const views: ReactNode[] = [];
    for (let i = 0; i < groups.length; i++) {
      const group = groups[i];
      if (!group) continue;
      const next = i + 1 < groups.length ? groups[i + 1] : undefined;
      const unitOf = (itemIndex: number) =>
        isGrid ? Math.floor(itemIndex / gridColumns) : itemIndex;
      const groupTop = offsetAt(prefix, unitCount, unitOf(group.startIndex));
      const groupBottom = next
        ? offsetAt(prefix, unitCount, unitOf(next.startIndex))
        : totalMain;
      if (groupBottom <= windowOffset || groupTop >= viewFar) continue;
      const headerSize = headerHeightsRef.current.get(group.key) ?? estimate;
      const anchor = Math.max(
        groupTop,
        Math.min(windowOffset, groupBottom - headerSize),
      );
      const anchorStyle: CSSProperties = horizontal
        ? reverse
          ? { insetInlineEnd: anchor }
          : { insetInlineStart: anchor }
        : reverse
          ? { bottom: anchor }
          : { top: anchor };
      views.push(
        <div
          key={group.key}
          data-slot='group-header'
          data-group-key={group.key}
          x-class={[horizontal ? groupHeaderHorizontal : groupHeader]}
          style={anchorStyle}
        >
          {group.render()}
        </div>,
      );
    }
    return views;
  })();

  const scrollToIndex = useCallback(
    (index: number, align: VirtualListAlign = 'auto') => {
      const el = containerRef.current;
      if (!el || items.length === 0) return;
      const target = Math.max(0, Math.min(items.length - 1, Math.floor(index)));
      const unit = isGrid
        ? Math.min(unitCount - 1, Math.floor(target / gridColumns))
        : target;
      const start = prefix[unit] ?? 0;
      const unitSize = isDynamic
        ? rowHeightsRef.current.get(unit) ?? estimate
        : itemHeight;
      const axis = horizontal ? 'x' : 'y';
      const extent = horizontal
        ? el.clientWidth || width || 0
        : el.clientHeight || height;
      const maxScroll = Math.max(
        0,
        (horizontal ? el.scrollWidth : el.scrollHeight) - extent,
      );
      const scrollFor = (a: 'start' | 'center' | 'end'): number => {
        if (a === 'start') return start;
        if (a === 'end') return start + unitSize - extent;
        return start + unitSize / 2 - extent / 2;
      };
      const applyScroll = (offset: number) => {
        writeScrollOffset(el, axis, Math.max(0, Math.min(offset, maxScroll)));
        setScrollMain(readScrollOffset(el, axis));
      };
      let mainOffset: number | null;
      if (reverse) {
        const current = Math.max(0, maxScroll - readScrollOffset(el, axis));
        if (
          align === 'auto' &&
          start >= current &&
          start + unitSize <= current + extent
        ) {
          mainOffset = null;
        } else {
          const a =
            align === 'auto' ? (start < current ? 'end' : 'start') : align;
          mainOffset = maxScroll - scrollFor(a);
        }
      } else {
        const current = readScrollOffset(el, axis);
        if (
          align === 'auto' &&
          start >= current &&
          start + unitSize <= current + extent
        ) {
          mainOffset = null;
        } else {
          const a =
            align === 'auto' ? (start < current ? 'end' : 'start') : align;
          mainOffset = scrollFor(a);
        }
      }
      if (mainOffset !== null) applyScroll(mainOffset);
      if (isGrid) {
        const column = target % gridColumns;
        const colStart = column * cellWidth;
        const crossExtent = el.clientWidth || 0;
        if (crossExtent > 0) {
          const current = readScrollOffset(el, 'x');
          let next = current;
          if (colStart < current) next = colStart;
          else if (colStart + cellWidth > current + crossExtent)
            next = colStart + cellWidth - crossExtent;
          if (next !== current) {
            writeScrollOffset(
              el,
              'x',
              Math.max(
                0,
                Math.min(next, Math.max(0, el.scrollWidth - crossExtent)),
              ),
            );
            setScrollCross(readScrollOffset(el, 'x'));
          }
        }
      }
    },
    [
      prefix,
      items.length,
      isDynamic,
      estimate,
      itemHeight,
      height,
      width,
      reverse,
      horizontal,
      isGrid,
      unitCount,
      gridColumns,
      cellWidth,
    ],
  );

  useImperativeHandle(ref, () => ({ scrollToIndex }), [scrollToIndex]);

  const portStyle: CSSProperties = horizontal
    ? { height, ...(width !== undefined ? { width } : undefined), ...style }
    : { height, ...style };
  const spacerStyle: CSSProperties = horizontal
    ? { width: totalMain }
    : isGrid
      ? { height: totalMain, width: totalCross }
      : { height: totalMain };

  return (
    <div
      ref={containerRef}
      data-slot='virtual-list'
      x-class={[horizontal ? containerHorizontal : container, className]}
      style={portStyle}
      {...rest}
    >
      <div
        data-slot='viewport'
        x-class={[horizontal ? viewportHorizontal : viewport]}
        style={spacerStyle}
      >
        {isGrid
          ? Array.from({ length: endIndex - startIndex }, (_, i) => {
              const row = startIndex + i;
              const rowStyle: CSSProperties = {
                position: 'absolute',
                width: '100%',
              };
              if (reverse) rowStyle.bottom = prefix[row];
              else rowStyle.top = prefix[row];
              if (isDynamic) {
                const measured = rowHeightsRef.current.get(row);
                if (measured !== undefined) rowStyle.height = measured;
              } else {
                rowStyle.height = itemHeight;
              }
              const cells: ReactNode[] = [];
              for (let col = colStartIndex; col < colEndIndex; col++) {
                const index = row * gridColumns + col;
                const item = items[index];
                if (item === undefined) break;
                cells.push(
                  <div
                    key={col}
                    data-slot='item'
                    data-cell={index}
                    style={{ flex: 'none', width: cellWidth }}
                  >
                    {renderItem(item, index)}
                  </div>,
                );
              }
              return (
                <div key={row} data-slot='row' data-index={row} style={rowStyle}>
                  <div
                    style={{
                      display: 'flex',
                      height: '100%',
                      marginInlineStart: colStartIndex * cellWidth,
                    }}
                  >
                    {cells}
                  </div>
                </div>
              );
            })
          : items.slice(startIndex, endIndex).map((item, i) => {
              const index = startIndex + i;
              const unitStyle: CSSProperties = horizontal
                ? { position: 'absolute', height: '100%' }
                : { position: 'absolute', width: '100%' };
              if (reverse) {
                if (horizontal) unitStyle.insetInlineEnd = prefix[index];
                else unitStyle.bottom = prefix[index];
              } else if (horizontal) {
                unitStyle.insetInlineStart = prefix[index];
              } else {
                unitStyle.top = prefix[index];
              }
              if (isDynamic) {
                const measured = rowHeightsRef.current.get(index);
                if (measured !== undefined) {
                  if (horizontal) unitStyle.width = measured;
                  else unitStyle.height = measured;
                }
              } else if (horizontal) {
                unitStyle.width = itemHeight;
              } else {
                unitStyle.height = itemHeight;
              }
              return (
                <div key={index} data-slot='item' data-index={index} style={unitStyle}>
                  {renderItem(item, index)}
                </div>
              );
            })}
        {headerViews}
      </div>
    </div>
  );
}

export type {
  VirtualListProps,
  VirtualListHandle,
  VirtualListGroup,
  VirtualListAlign,
  VirtualListOrientation,
};
