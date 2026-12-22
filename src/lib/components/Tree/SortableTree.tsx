import type {
  KeyboardEvent as ReactKeyboardEvent,
  PointerEventHandler,
  ReactNode,
} from 'react';
import type {
  CollisionDetection,
  DragEndEvent,
  DragStartEvent,
} from '@dnd-kit/core';

import type { SortableTreeMoveInfo } from './sortable-tree-utils';
import type { TreeNodeData, TreeProps } from './types';

import { DndContext, closestCenter } from '@dnd-kit/core';
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { useCallback, useMemo, useRef, useState } from 'react';

import { SortableHandleContext, useSortableHandle } from '../../utils/sortable-handle';
import { sortableItemStyle, useSortableSensors } from '../../utils/sortable-shared';
import { findNodeByKey } from '../../utils/tree-utils';

import Tree from './Tree';
import { filterTreeByQuery, flattenVisibleTree } from './utils';
import { resolveTreeMove, subtreeKeys } from './sortable-tree-utils';
import {
  grip,
  row,
  rowDraggable,
  rowDragging,
  rowInSubtree,
} from './sortable-tree-styles';

export type SortableTreeProps = {
  onMove?: (info: SortableTreeMoveInfo) => void;
  dragHandle?: boolean;
} & Omit<TreeProps, 'rowWrap' | 'keyboardNavigation'>;

const GripIcon = () => (
  <svg viewBox='0 0 10 16' fill='currentColor'>
    <circle cx='2.5' cy='2.5' r='1.5' />
    <circle cx='7.5' cy='2.5' r='1.5' />
    <circle cx='2.5' cy='8' r='1.5' />
    <circle cx='7.5' cy='8' r='1.5' />
    <circle cx='2.5' cy='13.5' r='1.5' />
    <circle cx='7.5' cy='13.5' r='1.5' />
  </svg>
);

function TreeDragGrip() {
  const handle = useSortableHandle();
  if (!handle) return null;
  const onPointerDown = handle.listeners?.onPointerDown as
    | PointerEventHandler<HTMLSpanElement>
    | undefined;
  return (
    <span aria-hidden='true' data-slot='drag-handle' x-class={[grip]} onPointerDown={onPointerDown}>
      <GripIcon />
    </span>
  );
}

type SortableRowProps = {
  node: TreeNodeData;
  treeDisabled: boolean;
  inDraggedSubtree: boolean;
  handleMode: boolean;
  children: ReactNode;
};

function SortableRow({
  node,
  treeDisabled,
  inDraggedSubtree,
  handleMode,
  children,
}: SortableRowProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: node.key, disabled: treeDisabled || !!node.disabled });

  function handleKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    const lift = listeners?.onKeyDown as
      | ((event: ReactKeyboardEvent<HTMLDivElement>) => void)
      | undefined;
    lift?.(event);
    if (event.defaultPrevented) event.stopPropagation();
  }

  return (
    <SortableHandleContext.Provider value={{ attributes, listeners }}>
      <div
        ref={setNodeRef}
        data-slot='sortable-row'
        data-sortable-row=''
        style={sortableItemStyle(transform, transition)}
        x-class={[
          row,
          !handleMode && rowDraggable,
          isDragging && rowDragging,
          inDraggedSubtree && rowInSubtree,
        ]}
        {...(handleMode ? undefined : listeners)}
        onKeyDown={handleKeyDown}
      >
        {children}
      </div>
    </SortableHandleContext.Provider>
  );
}

export default function SortableTree({
  treeData,
  disabled = false,
  dragHandle = false,
  titleRender,
  searchValue,
  expandedKeys,
  onExpand,
  onMove,
  className,
  ...rest
}: SortableTreeProps) {
  const sensors = useSortableSensors();
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const draggedSubtreeRef = useRef<Set<string>>(new Set());

  const [mirrorExpanded, setMirrorExpanded] = useState<string[]>([]);
  const handleExpand = useCallback<
    NonNullable<TreeProps['onExpand']>
  >(
    (keys, info) => {
      setMirrorExpanded(keys);
      onExpand?.(keys, info);
    },
    [onExpand]
  );

  const filtered = useMemo(
    () => filterTreeByQuery(treeData, searchValue),
    [treeData, searchValue]
  );
  const baseExpanded = Array.isArray(expandedKeys)
    ? expandedKeys
    : mirrorExpanded;
  const effectiveExpandedKeys = useMemo(() => {
    if (!filtered || filtered.ancestorKeys.length === 0) return baseExpanded;
    return Array.from(new Set([...baseExpanded, ...filtered.ancestorKeys]));
  }, [baseExpanded, filtered]);

  const displayData = filtered ? filtered.tree : treeData;
  const items = useMemo(
    () =>
      flattenVisibleTree(displayData, effectiveExpandedKeys, false).map(
        (visibleRow) => visibleRow.key
      ),
    [displayData, effectiveExpandedKeys]
  );

  const collisionDetection = useCallback<CollisionDetection>(
    (args) => {
      const containers =
        activeKey !== null
          ? args.droppableContainers.filter(
              (container) =>
                String(container.id) === activeKey ||
                !draggedSubtreeRef.current.has(String(container.id))
            )
          : args.droppableContainers;
      return closestCenter({ ...args, droppableContainers: containers });
    },
    [activeKey]
  );

  const handleDragStart = useCallback(
    (event: DragStartEvent) => {
      const key = String(event.active.id);
      const node = findNodeByKey(treeData, key);
      draggedSubtreeRef.current = node ? subtreeKeys(node) : new Set();
      setActiveKey(key);
    },
    [treeData]
  );

  const endDrag = useCallback(() => {
    draggedSubtreeRef.current = new Set();
    setActiveKey(null);
  }, []);

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      endDrag();
      if (!event.over) return;
      const info = resolveTreeMove(
        treeData,
        String(event.active.id),
        String(event.over.id)
      );
      if (info) onMove?.(info);
    },
    [endDrag, onMove, treeData]
  );

  const wrapRow = useCallback(
    (rowNode: ReactNode, node: TreeNodeData) => (
      <SortableRow
        node={node}
        treeDisabled={disabled}
        handleMode={dragHandle}
        inDraggedSubtree={
          activeKey !== null &&
          activeKey !== node.key &&
          draggedSubtreeRef.current.has(node.key)
        }
      >
        {rowNode}
      </SortableRow>
    ),
    [activeKey, disabled, dragHandle]
  );

  const mergedTitleRender =
    dragHandle || titleRender
      ? (node: TreeNodeData) => (
          <>
            {dragHandle && <TreeDragGrip />}
            {titleRender ? titleRender(node) : node.title}
          </>
        )
      : undefined;

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={collisionDetection}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={endDrag}
    >
      <SortableContext items={items} strategy={verticalListSortingStrategy}>
        <Tree
          treeData={treeData}
          disabled={disabled}
          searchValue={searchValue}
          titleRender={mergedTitleRender}
          expandedKeys={expandedKeys}
          onExpand={handleExpand}
          rowWrap={wrapRow}
          keyboardNavigation={activeKey === null}
          className={className}
          {...rest}
        />
      </SortableContext>
    </DndContext>
  );
}

export type { SortableTreeMoveInfo };
