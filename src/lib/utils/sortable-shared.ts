import type { Transform } from '@dnd-kit/utilities';

import {
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';


export function useSortableSensors() {
  return useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );
}

export { horizontalListSortingStrategy } from '@dnd-kit/sortable';

export function sortableItemStyle(
  transform: Transform | null,
  transition: string | null | undefined
) {
  return {
    transform: CSS.Translate.toString(transform),
    transition: transition ?? undefined,
  };
}
