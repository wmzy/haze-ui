import type { ComponentPropsWithRef, ElementType, ReactNode } from 'react';
import type { StatusColor } from '../../utils/status-skin';

import { dismissBtn } from '../../utils/status-skin';
import TagRemoveButton from '../../utils/tag-remove-button';

import { base, colors, tagSizes, closeBtn, linkShape } from './tag-styles';

type TagOwnProps = {
  color?: StatusColor;
  size?: 'sm' | 'md';
  closable?: boolean;
  onClose?: () => void;
  removeLabel?: string;
  children: ReactNode;
};

type TagProps<T extends ElementType = 'span'> = TagOwnProps & {
  as?: T;
} & Omit<ComponentPropsWithRef<T>, keyof TagOwnProps | 'as'>;

export default function Tag<T extends ElementType = 'span'>({
  color = 'default',
  size = 'md',
  closable = false,
  onClose,
  removeLabel = 'Remove',
  as,
  className,
  children,
  ...rest
}: TagProps<T>) {
  const Root = (as ?? 'span');
  return (
    <Root
      data-slot="tag"
      x-class={[base, colors[color], tagSizes[size], as !== undefined && linkShape, className]}
      {...rest}
    >
      {children}
      {closable && (
        <TagRemoveButton
          className={[dismissBtn, closeBtn]}
          removeLabel={removeLabel}
          onRemove={() => onClose?.()}
        />
      )}
    </Root>
  );
}

export type { TagOwnProps, TagProps };
