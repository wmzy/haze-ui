import type { ComponentPropsWithoutRef, ReactNode } from 'react';

import { css } from '@linaria/core';

import { focusRingVisible } from '../../utils/focus-ring';
import {
  navItemActive,
  navItemBadge,
  navItemBase,
  navItemIcon,
} from '../../utils/nav-item-skin';

import { Badge } from '../Badge';


type TabBarProps = {
  children: ReactNode;
} & Omit<ComponentPropsWithoutRef<'nav'>, 'children'>;

const bar = css`
  box-sizing: border-box;
  display: flex;
  flex-direction: row;
  align-items: stretch;
  min-height: calc(var(--haze-space-12) + var(--haze-space-2));
  padding-block-end: calc(var(--haze-space-1) + env(safe-area-inset-bottom));
  border-block-start: 1px solid var(--haze-color-border);
  background: var(--haze-color-bg);
  overflow-x: auto;
`;

export default function TabBar({
  children,
  className,
  ...rest
}: TabBarProps) {
  return (
    <nav data-slot='tab-bar' x-class={[bar, className]} {...rest}>
      {children}
    </nav>
  );
}


type TabBarItemProps = {
  icon: ReactNode;
  label: string;
  badge?: ReactNode;
  active?: boolean;
  onSelect?: () => void;
  onReselect?: () => void;
} & Omit<ComponentPropsWithoutRef<'button'>, 'type' | 'children' | 'onSelect'>;

const item = css`
  flex-direction: column;
  gap: var(--haze-space-1);
  flex: 1 1 0;
  min-width: max-content;
  min-height: calc(var(--haze-space-10) + var(--haze-space-1));
  padding: var(--haze-space-1) var(--haze-space-2);
  border-radius: var(--haze-radius-sm);
  font-family: inherit;
  font-size: var(--haze-text-xs);

`;

const itemActiveTokens = css`
  --haze-nav-item-active-color: var(--haze-color-primary);
  --haze-nav-item-active-hover-bg: var(--haze-color-primary-subtle);
`;

const indicator = css`
  position: absolute;
  inset-block-start: 0;
  inset-inline: 0;
  height: calc(var(--haze-space-1) / 2);
  background: var(--haze-color-primary);
`;

const itemIconAnchor = css`
  position: relative;
`;

const itemLabel = css`
  line-height: var(--haze-leading-tight);
  white-space: nowrap;
`;

export function TabBarItem({
  icon,
  label,
  badge,
  active = false,
  onSelect,
  onReselect,
  className,
  onClick,
  ...rest
}: TabBarItemProps) {
  return (
    <button
      type='button'
      data-slot='tab-bar-item'
      aria-current={active ? 'true' : undefined}
      onClick={(event) => {
        onClick?.(event);
        if (active) onReselect?.();
        else onSelect?.();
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
        data-slot='tab-bar-item-icon'
        x-class={[navItemIcon, itemIconAnchor]}
        aria-hidden='true'
      >
        {icon}
        {badge !== undefined && badge !== null && (
          <span data-slot='tab-bar-item-badge' x-class={navItemBadge}>
            <Badge size='sm'>{badge}</Badge>
          </span>
        )}
      </span>
      <span data-slot='tab-bar-item-label' x-class={itemLabel}>
        {label}
      </span>
      {active && (
        <span
          data-slot='tab-bar-item-indicator'
          x-class={indicator}
          aria-hidden='true'
        />
      )}
    </button>
  );
}

export type { TabBarProps, TabBarItemProps };
