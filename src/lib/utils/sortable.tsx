import type { ReactNode } from 'react';
import type { DragEndEvent, DragStartEvent } from '@dnd-kit/core';
import type { SortingStrategy } from '@dnd-kit/sortable';

import { css } from '@linaria/core';

import { DndContext, closestCenter } from '@dnd-kit/core';
import { SortableContext, useSortable } from '@dnd-kit/sortable';

import { SortableHandleContext } from './sortable-handle';
import { sortableItemStyle, useSortableSensors } from './sortable-shared';


type SortableRegionProps = {
  ids: (string | number)[];
  strategy: SortingStrategy;
  onMove: (from: number, to: number) => void;
  onDragStart?: (event: DragStartEvent) => void;
  onDragEnd?: () => void;
  children: ReactNode;
};

export function SortableRegion({
  ids,
  strategy,
  onMove,
  onDragStart,
  onDragEnd,
  children,
}: SortableRegionProps) {
  const sensors = useSortableSensors();

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    onDragEnd?.();
    if (!over || active.id === over.id) return;
    onMove(ids.indexOf(active.id), ids.indexOf(over.id));
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={onDragStart}
      onDragEnd={handleDragEnd}
    >
      <SortableContext items={ids} strategy={strategy}>
        {children}
      </SortableContext>
    </DndContext>
  );
}

const sortableNode = css`
  display: inline-flex;
`;

const sortableNodeDragging = css`
  position: relative;
  z-index: var(--haze-z-local-1);
`;

type SortableItemProps = {
  id: string | number;
  className?: string;
  children: ReactNode;
};

export function SortableItem({ id, className, children }: SortableItemProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id,
  });

  return (
    <SortableHandleContext.Provider value={{ attributes, listeners }}>
      <span
        ref={setNodeRef}
        data-slot='sortable-item'
        style={sortableItemStyle(transform, transition)}
        x-class={[sortableNode, isDragging && sortableNodeDragging, className]}
      >
        {children}
      </span>
    </SortableHandleContext.Provider>
  );
}
