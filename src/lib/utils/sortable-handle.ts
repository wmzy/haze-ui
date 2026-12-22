import type { DraggableAttributes, DraggableSyntheticListeners } from '@dnd-kit/core';

import { css } from '@linaria/core';
import { createContext, useContext } from 'react';


type SortableHandle = {
  attributes: DraggableAttributes;
  listeners: DraggableSyntheticListeners;
};

export const SortableHandleContext = createContext<SortableHandle | null>(null);

export function useSortableHandle() {
  return useContext(SortableHandleContext);
}

export const sortableHandle = css`
  cursor: grab;
  touch-action: none;
  user-select: none;
`;
