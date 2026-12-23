import type { ComponentPropsWithoutRef, ReactNode } from 'react';

import { Children, isValidElement } from 'react';

import { css } from '@linaria/core';

import { focusRingVisible } from '../../utils/focus-ring';
import {
  navItemActive,
  navItemBadge,
  navItemBase,
  navItemIcon,
} from '../../utils/nav-item-skin';

import { Badge } from '../Badge';
import { Tooltip } from '../Tooltip';


type ActivityRailProps = {
  children: ReactNode;
  orientation?: 'vertical' | 'horizontal';
} & Omit<ComponentPropsWithoutRef<'nav'>, 'children'>;

const rail = css`
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--haze-space-1);
  padding-block: var(--haze-space-1);
  width: var(--haze-space-12);
  height: 100%;
  border-inline-end: 1px solid var(--haze-color-border);
`;

const railHorizontal = css`
  @container rail-track (min-width: 96px) {
    flex-direction: row;
    width: 100%;
    height: var(--haze-space-12);
    padding-inline: var(--haze-space-1);
    border-inline-end: none;
    border-block-end: 1px solid var(--haze-color-border);

    & [data-slot='activity-rail-item-indicator'] {
      inset-block: auto;
      inset-block-start: calc(var(--haze-space-1) / -2);
      inset-inline: 0;
      width: auto;
      height: calc(var(--haze-space-1) / 2);
    }
  }
`;

const endGroup = css`
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--haze-space-1);
  margin-block-start: auto;
`;

const endGroupHorizontal = css`
  @container rail-track (min-width: 96px) {
    flex-direction: row;
    margin-block-start: 0;
    margin-inline-start: auto;
  }
`;

export default function ActivityRail({
  orientation,
  children,
  className,
  ...rest
}: ActivityRailProps) {
  const startItems: ReactNode[] = [];
  const endItems: ReactNode[] = [];
  Children.forEach(children, (child) => {
    if (isValidElement<{ slot?: 'start' | 'end' }>(child) && child.props.slot === 'end') {
      endItems.push(child);
    } else {
      startItems.push(child);
    }
  });

  return (
    <nav
      data-slot='activity-rail'
      data-orientation={orientation}
      x-class={[rail, railHorizontal, className]}
      {...rest}
    >
      {startItems}
      {endItems.length > 0 && (
        <div
          data-slot='activity-rail-end'
          x-class={[endGroup, endGroupHorizontal]}
        >
          {endItems}
        </div>
      )}
    </nav>
  );
}


type ActivityRailItemProps = {
  icon: ReactNode;
  label: string;
  badge?: ReactNode;
  active?: boolean;
  onSelect?: () => void;
  slot?: 'start' | 'end';
} & Omit<ComponentPropsWithoutRef<'button'>, 'type' | 'children' | 'slot'>;

const item = css`
  padding: var(--haze-space-0);
  width: calc(var(--haze-space-10) + var(--haze-space-1));
  height: calc(var(--haze-space-10) + var(--haze-space-1));
  border-radius: var(--haze-radius-md);

`;

const itemActiveTokens = css`
  --haze-nav-item-active-color: var(--haze-color-text);
  --haze-nav-item-active-hover-bg: var(--haze-color-bg-muted);
`;

const indicator = css`
  position: absolute;
  inset-block: 0;
  inset-inline-start: calc(var(--haze-space-1) / -2);
  width: calc(var(--haze-space-1) / 2);
  border-radius: var(--haze-radius-full);
  background: var(--haze-color-primary);
`;

export function ActivityRailItem({
  icon,
  label,
  badge,
  active = false,
  onSelect,
  slot = 'start',
  className,
  onClick,
  ...rest
}: ActivityRailItemProps) {
  const button = (
    <button
      type='button'
      data-slot='activity-rail-item'
      data-rail-slot={slot}
      aria-label={label}
      aria-current={active ? 'true' : undefined}
      onClick={(event) => {
        onClick?.(event);
        onSelect?.();
      }}
      x-class={[
        navItemBase,
        item,
        focusRingVisible,
        active && navItemActive,
        active && itemActiveTokens,
        className,
      ]}
      {...rest}
    >
      <span
        data-slot='activity-rail-item-icon'
        x-class={navItemIcon}
        aria-hidden='true'
      >
        {icon}
      </span>
      {badge !== undefined && badge !== null && (
        <span data-slot='activity-rail-item-badge' x-class={navItemBadge}>
          <Badge size='sm'>{badge}</Badge>
        </span>
      )}
      {active && (
        <span
          data-slot='activity-rail-item-indicator'
          x-class={indicator}
          aria-hidden='true'
        />
      )}
    </button>
  );

  return (
    <Tooltip content={label} position='right'>
      {button}
    </Tooltip>
  );
}

export type { ActivityRailProps, ActivityRailItemProps };
