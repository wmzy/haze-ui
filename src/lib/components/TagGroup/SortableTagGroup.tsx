import type { ReactNode } from 'react';

import { Children } from 'react';

import { arrayMove, rectSortingStrategy } from '@dnd-kit/sortable';

import { SortableItem, SortableRegion } from '../../utils/sortable';
import { mergeClassNames, useConfigDefaults } from '../ConfigProvider/useConfigDefaults';

import { TagGroupItemClassNamesContext, type TagGroupClassNames } from './TagGroup';
import { group } from './tag-group-styles';

type SortableTagGroupProps = {
  children: ReactNode;
  className?: string;
  classNames?: TagGroupClassNames;
  onReorder?: (nextOrder: number[]) => void;
};

export default function SortableTagGroup({
  children,
  className,
  classNames,
  onReorder,
}: SortableTagGroupProps) {
  const config = useConfigDefaults('TagGroup');
  const resolvedClassNames = mergeClassNames(config, classNames);

  const items = Children.toArray(children);
  const ids = items.map((_, index) => index);

  return (
    <TagGroupItemClassNamesContext.Provider value={resolvedClassNames}>
      <div data-slot="tag-group" x-class={[group, className, resolvedClassNames?.root]} role="group">
        <SortableRegion
          ids={ids}
          strategy={rectSortingStrategy}
          onMove={(from, to) => onReorder?.(arrayMove(ids, from, to))}
        >
          {items.map((child, index) => (
            <SortableItem key={index} id={index}>
              {child}
            </SortableItem>
          ))}
        </SortableRegion>
      </div>
    </TagGroupItemClassNamesContext.Provider>
  );
}

export type { SortableTagGroupProps };
