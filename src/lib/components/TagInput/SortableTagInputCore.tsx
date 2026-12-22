import type { TagInputCoreProps } from './TagInputCore';

import { rectSortingStrategy, useSortable } from '@dnd-kit/sortable';

import { SortableRegion } from '../../utils/sortable';
import { sortableItemStyle } from '../../utils/sortable-shared';

import { removeBtn, tag } from '../../utils/tag-skin';
import TagRemoveButton from '../../utils/tag-remove-button';

import TagInputCore from './TagInputCore';
import { tagHandle, tagDragging } from './tag-input-styles';

type SortableTagInputCoreProps = Omit<
  TagInputCoreProps,
  'renderTag' | 'wrapTagList'
>;

type SortableTagProps = {
  id: number;
  label: string;
  removeLabel: string;
  onRemove: () => void;
};

function SortableTag({ id, label, removeLabel, onRemove }: SortableTagProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id,
  });

  return (
    <li
      ref={setNodeRef}
      data-slot="item"
      style={sortableItemStyle(transform, transition)}
      x-class={[tag, isDragging && tagDragging]}
    >
      <span data-slot="handle" x-class={[tagHandle]} {...attributes} {...listeners}>
        {label}
      </span>
      <TagRemoveButton className={removeBtn} removeLabel={removeLabel} onRemove={onRemove} />
    </li>
  );
}

export default function SortableTagInputCore(props: SortableTagInputCoreProps) {
  const { disabled } = props;
  return (
    <TagInputCore
      {...props}
      renderTag={
        disabled
          ? undefined
          : (slot) => (
              <SortableTag
                key={slot.index}
                id={slot.index}
                label={slot.tag}
                removeLabel={slot.removeLabel}
                onRemove={slot.onRemove}
              />
            )
      }
      wrapTagList={
        disabled
          ? undefined
          : (list, { count, onMove }) => (
              <SortableRegion
                ids={Array.from({ length: count }, (_, i) => i)}
                strategy={rectSortingStrategy}
                onMove={onMove}
              >
                {list}
              </SortableRegion>
            )
      }
    />
  );
}

export type { SortableTagInputCoreProps };
