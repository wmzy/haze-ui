/* eslint-disable react-hooks/refs -- drag clamping measures the live strip and node refs only while a dnd-kit transform is active; these refs are DOM measurements, not render state. */
import type {
  KeyboardEvent as ReactKeyboardEvent,
  PointerEventHandler,
  ReactNode,
  RefObject,
} from 'react';

import {
  Children,
  createContext,
  isValidElement,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { arrayMove, horizontalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { css } from '@linaria/core';

import { useMergedRefs } from '../../utils/refs';
import { SortableRegion } from '../../utils/sortable';
import { sortableItemStyle } from '../../utils/sortable-shared';

import { edgeScrollDelta } from './edge-scroll';
import { collectTabMetas } from './tab-metas';
import TabList from './TabList';
import { useTabsContext } from './TabsContext';

type SortableTabListProps = {
  children: ReactNode;
  className?: string;
  onReorder?: (nextOrder: number[]) => void;
};

const sortableTab = css`
  display: flex;
  position: relative;
  flex: 0 1 auto;
  min-width: calc(var(--haze-space-8) * 2);
  max-width: calc(var(--haze-space-16) * 4);
  cursor: grab;
  touch-action: none;

  & [role='tab'] {
    cursor: inherit;
  }
`;

const sortableTabActive = css`
  min-width: calc(var(--haze-space-10) * 3);
`;

const sortableTabDragging = css`
  z-index: var(--haze-z-local-1);
`;

const TabStripRefContext = createContext<
  RefObject<HTMLDivElement | null> | null
>(null);

function clampToStrip(
  transform: { x?: number; y?: number },
  strip: HTMLDivElement,
  node: HTMLElement
): { x: number; y: number; scaleX: number; scaleY: number } | null {
  if (node.offsetParent !== strip) return null;
  let contentEnd = 0;
  for (const child of Array.from(strip.children)) {
    const box = child as HTMLElement;
    contentEnd = Math.max(contentEnd, box.offsetLeft + box.offsetWidth);
  }
  if (contentEnd <= 0) return null;
  const restLeft = node.offsetLeft;
  const minX = -restLeft;
  const maxX = contentEnd - node.offsetWidth - restLeft;
  return {
    x: Math.max(minX, Math.min(transform.x ?? 0, maxX)),
    y: 0,
    scaleX: 1,
    scaleY: 1,
  };
}

type SortableTabItemProps = {
  id: string | number;
  children: ReactNode;
};

function SortableTabItem({ id, children }: SortableTabItemProps) {
  const { value, setValue } = useTabsContext();
  const { listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });
  const selectionAtLift = useRef<string | null>(null);
  const stripRef = useContext(TabStripRefContext);
  const selfRef = useRef<HTMLSpanElement>(null);
  const setRefs = useMergedRefs(selfRef, setNodeRef);
  const wrappedValue = isValidElement<{ value?: string }>(children)
    ? children.props.value
    : undefined;
  const isActive = wrappedValue !== undefined && value === wrappedValue;

  const clampedTransform = useMemo(() => {
    const strip = stripRef?.current;
    const node = selfRef.current;
    if (!transform || !strip || !node) return transform;
    return clampToStrip(transform, strip, node) ?? transform;
  }, [transform, stripRef]);

  useEffect(() => {
    if (isDragging) {
      if (selectionAtLift.current === null) selectionAtLift.current = value;
      return;
    }
    const saved = selectionAtLift.current;
    if (saved === null) return;
    selectionAtLift.current = null;
    if (saved !== value) setValue(saved);
  }, [isDragging, value, setValue]);

  function handleKeyDownCapture(event: ReactKeyboardEvent<HTMLSpanElement>) {
    const lift = listeners?.onKeyDown as
      | ((event: ReactKeyboardEvent<HTMLSpanElement>) => void)
      | undefined;
    lift?.(event);
    if (event.defaultPrevented) event.stopPropagation();
  }

  const onPointerDown = listeners?.onPointerDown as
    | PointerEventHandler<HTMLSpanElement>
    | undefined;

  return (
    <span
      ref={setRefs}
      data-slot='sortable-tab'
      style={sortableItemStyle(clampedTransform, transition)}
      onPointerDown={onPointerDown}
      onKeyDownCapture={handleKeyDownCapture}
      x-class={[
        sortableTab,
        isActive && sortableTabActive,
        isDragging && sortableTabDragging,
      ]}
    >
      {children}
    </span>
  );
}

export default function SortableTabList({
  className,
  onReorder,
  children,
}: SortableTabListProps) {
  const items = Children.toArray(children);
  const ids = items.map((child, index) => {
    if (isValidElement(child)) {
      const value = (child.props as { value?: string | number }).value;
      if (value !== undefined) return value;
    }
    return index;
  });

  const tabMetas = useMemo(() => collectTabMetas(items), [items]);

  const listRef = useRef<HTMLDivElement>(null);
  const pointerX = useRef(0);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    if (!dragging) return;
    let frame = 0;
    const tick = () => {
      const strip = listRef.current;
      if (strip) {
        const rect = strip.getBoundingClientRect();
        strip.scrollLeft += edgeScrollDelta(rect, pointerX.current);
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    const track = (event: PointerEvent) => {
      pointerX.current = event.clientX;
    };
    window.addEventListener('pointermove', track);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', track);
    };
  }, [dragging]);

  return (
    <div>
      <TabStripRefContext.Provider value={listRef}>
        <SortableRegion
          ids={ids}
          strategy={horizontalListSortingStrategy}
          onMove={(from, to) =>
            onReorder?.(
              arrayMove(ids, from, to).map((id) => ids.indexOf(id))
            )
          }
          onDragStart={(event) =>
            setDragging(event.activatorEvent.type === 'pointerdown')
          }
          onDragEnd={() => setDragging(false)}
        >
          <TabList className={className} listRef={listRef} tabMetas={tabMetas}>
            {items.map((child, index) => (
              <SortableTabItem key={ids[index] ?? index} id={ids[index] ?? index}>
                {child}
              </SortableTabItem>
            ))}
          </TabList>
        </SortableRegion>
      </TabStripRefContext.Provider>
    </div>
  );
}

export type { SortableTabListProps };
