import type {
  FocusEvent as ReactFocusEvent,
  KeyboardEvent as ReactKeyboardEvent,
} from 'react';
import type { VirtualListAlign, VirtualListHandle } from '../VirtualList';

import type {
  TreeNodeData,
  TreeProps,
  TreeVirtualizedConfig,
} from './types';
import type { VisibleTreeRow } from './utils';

import { useControl } from 'react-use-control';

import { css } from '@linaria/core';
import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';

import { getDirection, inlineAxisKeys } from '../../utils/direction';
import { useMergedRefs } from '../../utils/refs';
import {
  computeCheckedState,
  findNodeByKey,
  getChildKeys,
  getParentKey,
  mergeLoadedChildren,
} from '../../utils/tree-utils';
import { usePendingFocus } from '../../utils/use-pending-focus';
import { useStrings } from '../LocaleProvider';
import { VirtualList } from '../VirtualList';

import TreeItem from './TreeItem';
import {
  filterTreeByQuery,
  flattenVisibleTree,
  pruneLoadedChildren,
} from './utils';

const base = css`
  font-family: var(--haze-font-sans);
  font-size: var(--haze-text-sm);
  color: var(--haze-color-text);
  overflow: auto;
`;

const virtualTree = css`
  font-family: var(--haze-font-sans);
  font-size: var(--haze-text-sm);
  color: var(--haze-color-text);
`;

const VIRTUAL_TREE_HEIGHT = 320;
const VIRTUAL_TREE_ROW_HEIGHT = 32;

const group = css`
  min-width: 0;
`;

const emptyBlock = css`
  padding: var(--haze-space-3);
  color: var(--haze-color-text-muted);
  font-size: var(--haze-text-sm);
`;

function omitStatus(
  prev: Record<string, 'loading' | 'error'>,
  key: string
): Record<string, 'loading' | 'error'> {
  if (!(key in prev)) return prev;
  const next: Record<string, 'loading' | 'error'> = {};
  for (const [statusKey, status] of Object.entries(prev)) {
    if (statusKey !== key) next[statusKey] = status;
  }
  return next;
}

function computeCheckedKeys(
  keys: string[],
  data: TreeNodeData[],
  checkStrictly: boolean
): { checked: string[]; halfChecked: string[] } {
  if (checkStrictly) return { checked: keys, halfChecked: [] };
  return computeCheckedState(data, keys);
}

export default function Tree({
  treeData,
  multiple = false,
  checkable = false,
  checkStrictly = false,
  selectable = true,
  disabled = false,
  blockNode = false,
  showLine = false,
  showIcon = false,
  switcherIcon,
  loadingIcon,
  titleRender,
  iconRender,
  virtualized,
  loadData,
  searchValue,
  rowWrap,
  keyboardNavigation = true,
  scrollHandleRef,
  expandedKeys: expandedKeysControl,
  selectedKeys: selectedKeysControl,
  checkedKeys: checkedKeysControl,
  ref,
  className,
  onExpand,
  onSelect,
  onCheck,
}: TreeProps) {
  const strings = useStrings('tree');
  const [expandedKeys, setExpandedKeys] = useControl(
    expandedKeysControl,
    []
  );
  const [selectedKeys, setSelectedKeys] = useControl(
    selectedKeysControl,
    []
  );
  const [checkedKeysRaw, setCheckedKeysRaw] = useControl(
    checkedKeysControl,
    []
  );

  const rawChecked = checkedKeysRaw;

  const loadable = !!loadData;
  const [loadedChildren, setLoadedChildren] = useState<
    Record<string, TreeNodeData[]>
  >({});
  const [loadStatuses, setLoadStatuses] = useState<
    Record<string, 'loading' | 'error'>
  >({});
  const inFlightRef = useRef(new Set<string>());

  const loaded = useMemo(
    () => pruneLoadedChildren(loadedChildren, treeData),
    [loadedChildren, treeData]
  );
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- pruned loaded-children map is derived from treeData; syncing keeps the controlled map bounded as nodes disappear.
    if (loaded !== loadedChildren) setLoadedChildren(loaded);
  }, [loaded, loadedChildren]);

  const data = useMemo(
    () => mergeLoadedChildren(treeData, loaded),
    [treeData, loaded]
  );

  const startLoad = useCallback(
    (key: string, node: TreeNodeData) => {
      if (!loadData || inFlightRef.current.has(key)) return;
      inFlightRef.current.add(key);
      setLoadStatuses((prev) => ({ ...prev, [key]: 'loading' }));
      void loadData(node)
        .then((children) => {
          inFlightRef.current.delete(key);
          setLoadedChildren((prev) => ({ ...prev, [key]: children }));
          setLoadStatuses((prev) => omitStatus(prev, key));
        })
        .catch(() => {
          inFlightRef.current.delete(key);
          setLoadStatuses((prev) => ({ ...prev, [key]: 'error' }));
        });
    },
    [loadData]
  );

  function handleRetryLoad(key: string) {
    const node = findNodeByKey(data, key);
    if (!node) return;
    startLoad(key, node);
  }

  const filtered = useMemo(
    () => filterTreeByQuery(data, searchValue),
    [data, searchValue]
  );
  const searchActive = filtered !== null;
  const displayData = filtered ? filtered.tree : data;
  const effectiveExpandedKeys = useMemo(() => {
    if (!filtered || filtered.ancestorKeys.length === 0) return expandedKeys;
    return Array.from(new Set([...expandedKeys, ...filtered.ancestorKeys]));
  }, [expandedKeys, filtered]);

  useEffect(() => {
    if (!loadData) return;
    for (const key of effectiveExpandedKeys) {
      const node = findNodeByKey(data, key);
      if (!node || node.children?.length || node.isLeaf === true) continue;
      if (loaded[key] !== undefined || loadStatuses[key] !== undefined) {
        continue;
      }
      startLoad(key, node);
    }
  }, [loadData, startLoad, data, effectiveExpandedKeys, loaded, loadStatuses]);

  const derived = useMemo(
    () => computeCheckedKeys(rawChecked, data, checkStrictly),
    [rawChecked, data, checkStrictly]
  );
  const checkedKeys = derived.checked;
  const halfCheckedKeys = derived.halfChecked;

  const virtual = virtualized !== undefined && virtualized !== false;
  const virtualConfig: TreeVirtualizedConfig | undefined =
    typeof virtualized === 'object' ? virtualized : undefined;

  const [focusedKey, setFocusedKey] = useState<string | null>(null);

  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<VirtualListHandle>(null);

  const pendingFocus = usePendingFocus((key: string) => {
    const el = Array.from(
      rootRef.current?.querySelectorAll<HTMLElement>('[role="treeitem"]') ??
        []
    ).find((item) => item.dataset.treeKey === key);
    if (!el) return false;
    el.focus();
    return true;
  });
  const setRootRef = useMergedRefs(rootRef, ref);

  const visibleRows = useMemo(
    () => flattenVisibleTree(displayData, effectiveExpandedKeys, disabled),
    [displayData, effectiveExpandedKeys, disabled]
  );

  const stopKey = (() => {
    const focused = visibleRows.find(
      (row) => row.key === focusedKey && !row.disabled
    );
    if (focused) return focused.key;
    return visibleRows.find((row) => !row.disabled)?.key ?? null;
  })();

  function focusRow(index: number) {
    const row = visibleRows[index];
    if (!row || row.disabled) return;
    if (virtual) listRef.current?.scrollToIndex(index, 'auto');
    setFocusedKey(row.key);
    pendingFocus.request(row.key);
  }

  function nextFocusableIndex(from: number, step: 1 | -1): number {
    for (
      let i = from + step;
      i >= 0 && i < visibleRows.length;
      i += step
    ) {
      const row = visibleRows[i];
      if (row && !row.disabled) return i;
    }
    return -1;
  }

  function handleFocus(event: ReactFocusEvent<HTMLDivElement>) {
    const target = event.target as HTMLElement;
    if (target.getAttribute('role') !== 'treeitem') return;
    const key = target.dataset.treeKey;
    if (key) setFocusedKey(key);
  }

  function handleKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (!keyboardNavigation) return;
    const rows = visibleRows;
    if (rows.length === 0) return;
    const target = event.target as HTMLElement;
    if (target.getAttribute('role') !== 'treeitem') return;
    const currentKey = target.dataset.treeKey;
    const currentIndex = currentKey
      ? rows.findIndex((row) => row.key === currentKey)
      : -1;
    const current = currentIndex >= 0 ? rows[currentIndex] : undefined;
    if (!current || current.disabled) return;

    const isLeaf =
      current.node.isLeaf ??
      (!current.node.children?.length && !loadable);
    const { next: expandKey, prev: collapseKey } = inlineAxisKeys(
      'horizontal',
      getDirection(event.currentTarget)
    );

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        focusRow(nextFocusableIndex(currentIndex, 1));
        return;
      case 'ArrowUp':
        event.preventDefault();
        focusRow(nextFocusableIndex(currentIndex, -1));
        return;
      case expandKey: {
        event.preventDefault();
        if (isLeaf) return;
        if (effectiveExpandedKeys.includes(current.key)) {
          focusRow(nextFocusableIndex(currentIndex, 1));
        } else {
          handleToggle(current.key);
        }
        return;
      }
      case collapseKey: {
        event.preventDefault();
        if (!isLeaf && effectiveExpandedKeys.includes(current.key)) {
          handleToggle(current.key);
          return;
        }
        const parentIndex =
          current.parentKey === null
            ? -1
            : rows.findIndex((row) => row.key === current.parentKey);
        if (parentIndex >= 0) focusRow(parentIndex);
        return;
      }
      case 'Home':
        event.preventDefault();
        focusRow(nextFocusableIndex(-1, 1));
        return;
      case 'End':
        event.preventDefault();
        focusRow(nextFocusableIndex(rows.length, -1));
        return;
      case 'Enter':
        event.preventDefault();
        handleSelect(current.key);
        return;
      case ' ':
      case 'Space': {
        if (!checkable) return;
        event.preventDefault();
        handleCheck(current.key);
        return;
      }
    }
  }

  const pendingScroll = usePendingFocus(
    (request: { key: string; align: VirtualListAlign }) => {
      const index = visibleRows.findIndex((row) => row.key === request.key);
      if (index < 0) {
        return false;
      }
      if (virtual) {
        listRef.current?.scrollToIndex(index, request.align);
        return true;
      }
      const row = Array.from(
        rootRef.current?.querySelectorAll<HTMLElement>('[role="treeitem"]') ??
          []
      ).find((item) => item.dataset.treeKey === request.key);
      const block: ScrollLogicalPosition =
        request.align === 'start'
          ? 'start'
          : request.align === 'end'
            ? 'end'
            : request.align === 'center'
              ? 'center'
              : 'nearest';
      row?.scrollIntoView({ block });
      return true;
    }
  );

  const { request: requestScroll } = pendingScroll;

  const scrollToKey = useCallback(
    (key: string, align: VirtualListAlign = 'auto') => {
      requestScroll({ key, align });
    },
    [requestScroll]
  );

  useImperativeHandle(
    scrollHandleRef,
    () => ({ scrollToKey }),
    [scrollToKey]
  );

  function handleToggle(key: string) {
    const isExpanded = expandedKeys.includes(key);
    const newKeys = isExpanded
      ? expandedKeys.filter((k) => k !== key)
      : [...expandedKeys, key];

    setExpandedKeys(newKeys);
    if (!isExpanded && loadStatuses[key] === 'error') {
      setLoadStatuses((prev) => omitStatus(prev, key));
    }
    onExpand?.(newKeys, {
      expanded: !isExpanded,
      node: findNodeByKey(data, key)!,
    });
  }

  function handleSelect(key: string) {
    const node = findNodeByKey(data, key);
    if (!node?.selectable && node?.selectable !== undefined) return;
    if (!selectable) return;

    let newKeys: string[];
    if (multiple) {
      const idx = selectedKeys.indexOf(key);
      newKeys =
        idx >= 0
          ? selectedKeys.filter((k) => k !== key)
          : [...selectedKeys, key];
    } else {
      newKeys = selectedKeys.includes(key) ? [] : [key];
    }

    setSelectedKeys(newKeys);
    onSelect?.(newKeys, {
      selected: newKeys.includes(key),
      selectedNodes: newKeys
        .map((k) => findNodeByKey(data, k)!)
        .filter(Boolean),
      node: node!,
    });
  }

  function handleCheck(key: string) {
    if (!checkable) return;
    const node = findNodeByKey(data, key);
    if (node?.disableCheckbox) return;
    const isChecked = checkedKeys.includes(key);
    let newChecked: string[];

    if (checkStrictly) {
      newChecked = isChecked
        ? checkedKeys.filter((k) => k !== key)
        : [...checkedKeys, key];
    } else {
      const childKeys = getChildKeys(data, key);
      if (isChecked) {
        newChecked = checkedKeys.filter(
          (k) => k !== key && !childKeys.includes(k)
        );
        let parentKey = getParentKey(data, key);
        while (parentKey) {
          newChecked = newChecked.filter((k) => k !== parentKey);
          parentKey = getParentKey(data, parentKey);
        }
      } else {
        const toAdd = [key, ...childKeys].filter(
          (k) => !checkedKeys.includes(k)
        );
        newChecked = [...checkedKeys, ...toAdd];

        let parentKey = getParentKey(data, key);
        while (parentKey) {
          const siblings = getChildKeys(data, parentKey);
          const allSiblingsChecked = siblings.every((k) =>
            newChecked.includes(k)
          );
          if (allSiblingsChecked && !newChecked.includes(parentKey)) {
            newChecked.push(parentKey);
          }
          parentKey = getParentKey(data, parentKey);
        }
      }
    }

    const computed = computeCheckedKeys(newChecked, data, checkStrictly);

    setCheckedKeysRaw(checkStrictly ? newChecked : computed.checked);
    onCheck?.(checkStrictly ? newChecked : computed, {
      checked: !isChecked,
      checkedNodes: newChecked
        .map((k) => findNodeByKey(data, k)!)
        .filter(Boolean),
      node: findNodeByKey(data, key)!,
      halfCheckedKeys: computed.halfChecked,
    });
  }

  function treeItemProps(node: TreeNodeData, level: number, isLast: boolean[]) {
    const isChecked = checkedKeys.includes(node.key);
    const isHalfChecked = halfCheckedKeys.includes(node.key);
    const checkedState: 'checked' | 'halfChecked' | 'unchecked' = isChecked
      ? 'checked'
      : isHalfChecked
        ? 'halfChecked'
        : 'unchecked';
    const status = loadStatuses[node.key];
    const tabIndex: 0 | -1 = node.key === stopKey ? 0 : -1;

    return {
      node,
      level,
      expanded: effectiveExpandedKeys.includes(node.key),
      selected: selectedKeys.includes(node.key),
      checked: checkedState,
      disabled,
      checkable,
      selectable,
      blockNode,
      showLine,
      showIcon,
      switcherIcon,
      loadingIcon,
      loading: status === 'loading',
      loadable,
      loadFailed: status === 'error',
      searchValue,
      titleRender,
      iconRender,
      isLast,
      tabIndex,
      onToggle: () => handleToggle(node.key),
      onSelect: () => handleSelect(node.key),
      onCheck: () => handleCheck(node.key),
      onRetry: () => handleRetryLoad(node.key),
    };
  }

  function renderNodes(
    nodes: TreeNodeData[],
    level: number,
    parentIsLast: boolean[]
  ) {
    return nodes.map((node, index) => {
      const hasChildren = !!node.children?.length;
      const isExpanded = effectiveExpandedKeys.includes(node.key);

      const isLastAtThisLevel = index === nodes.length - 1;
      const currentIsLast = [...parentIsLast, isLastAtThisLevel];

      const row = <TreeItem {...treeItemProps(node, level, currentIsLast)} />;

      return (
        <div key={node.key} role='group' data-slot='group' x-class={group}>
          {rowWrap ? rowWrap(row, node) : row}
          {hasChildren && isExpanded && (
            <div data-slot='list'>
              {renderNodes(node.children!, level + 1, currentIsLast)}
            </div>
          )}
        </div>
      );
    });
  }

  function renderRow(row: VisibleTreeRow) {
    const item = (
      <TreeItem {...treeItemProps(row.node, row.level, row.isLast)} />
    );
    return rowWrap ? rowWrap(item, row.node) : item;
  }

  if (searchActive && displayData.length === 0) {
    return (
      <div
        role='tree'
        data-slot='tree'
        ref={setRootRef}
        onKeyDown={handleKeyDown}
        onFocus={handleFocus}
        x-class={[base, className]}
      >
        <div data-slot='empty' x-class={emptyBlock}>{strings.noMatch}</div>
      </div>
    );
  }

  if (virtual) {
    return (
      <div
        role='tree'
        data-slot='tree'
        ref={setRootRef}
        onKeyDown={handleKeyDown}
        onFocus={handleFocus}
        x-class={[virtualTree, className]}
      >
        <VirtualList
          ref={listRef}
          data-virtualized
          items={visibleRows}
          height={virtualConfig?.height ?? VIRTUAL_TREE_HEIGHT}
          itemHeight={virtualConfig?.itemHeight ?? VIRTUAL_TREE_ROW_HEIGHT}
          overscan={virtualConfig?.overscan}
          renderItem={renderRow}
        />
      </div>
    );
  }

  return (
    <div
      role='tree'
      data-slot='tree'
      ref={setRootRef}
      onKeyDown={handleKeyDown}
      onFocus={handleFocus}
      x-class={[base, className]}
    >
      {renderNodes(displayData, 0, [])}
    </div>
  );
}

export type { TreeProps, TreeVirtualizedConfig };
