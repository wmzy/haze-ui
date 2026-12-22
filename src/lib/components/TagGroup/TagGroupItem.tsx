import type { ReactNode } from 'react';

import { useContext } from 'react';
import { css } from '@linaria/core';

import { useStrings } from '../LocaleProvider';
import { sortableHandle, useSortableHandle } from '../../utils/sortable-handle';
import { removeBtn, tag as tagStyle } from '../../utils/tag-skin';

import { TagGroupItemClassNamesContext } from './TagGroup';

type TagGroupItemProps = {
  children: ReactNode;
  onClose?: () => void;
  className?: string;
};

const tagDelta = css`
  font-family: var(--haze-font-sans);

  &[data-slot='tag-group-item'] {
    padding: var(--haze-space-1) var(--haze-space-3);
    border-radius: var(--haze-radius-full);
    line-height: var(--haze-leading-tight);
  }
`;

export default function TagGroupItem({ children, onClose, className }: TagGroupItemProps) {
  const strings = useStrings('tagGroup');
  const slotClasses = useContext(TagGroupItemClassNamesContext);
  const handle = useSortableHandle();
  const label = handle ? (
    <span
      data-slot="drag-handle"
      x-class={[sortableHandle]}
      {...handle.attributes}
      {...handle.listeners}
    >
      {children}
    </span>
  ) : (
    children
  );

  return (
    <span data-slot="tag-group-item" x-class={[tagStyle, tagDelta, slotClasses?.item, className]}>
      {label}
      {onClose && (
        <button data-slot="remove-button" x-class={[removeBtn, slotClasses?.removeButton]} type="button" onClick={onClose} aria-label={strings.remove}>
          ×
        </button>
      )}
    </span>
  );
}

export type { TagGroupItemProps };
