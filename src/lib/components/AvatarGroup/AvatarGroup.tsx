import type { ComponentPropsWithoutRef } from 'react';

import { css } from '@linaria/core';
import { Children, isValidElement } from 'react';

import { avatarBase, avatarSizes } from '../Avatar/avatar-styles';

type AvatarGroupProps = {
  max?: number;
  total?: number;
  overflowLabel?: (count: number) => string;
} & ComponentPropsWithoutRef<'div'>;

const base = css`
  display: inline-flex;
  align-items: center;
`;

const item = css`
  display: inline-flex;
  border-radius: var(--haze-radius-full);
  border: 2px solid var(--haze-color-bg);
`;

const itemStacked = css`
  margin-inline-start: calc(-1 * var(--haze-space-3));
`;

const overflowDelta = css`
  box-sizing: border-box;
  line-height: var(--haze-leading-tight);
  white-space: nowrap;
`;

export default function AvatarGroup({
  max,
  total,
  overflowLabel = (count) => `+${count}`,
  className,
  children,
  ...rest
}: AvatarGroupProps) {
  const items = Children.toArray(children);
  const limit = max === undefined ? items.length : Math.max(max, 0);
  const truncating = items.length > limit;
  const visible = truncating ? items.slice(0, limit) : items;
  const overflowCount = total ?? items.length - limit;

  return (
    <div data-slot="avatar-group" x-class={[base, className]} {...rest}>
      {visible.map((child, index) => (
        <span
          key={isValidElement(child) && child.key ? child.key : index}
          data-slot="item"
          x-class={[item, index > 0 && itemStacked]}
        >
          {child}
        </span>
      ))}
      {truncating && (
        <span
          data-slot="overflow-badge"
          x-class={[item, avatarBase, avatarSizes.sm, overflowDelta, visible.length > 0 && itemStacked]}
        >
          {overflowLabel(overflowCount)}
        </span>
      )}
    </div>
  );
}

export type { AvatarGroupProps };
