import type { ComponentPropsWithRef, ElementType, MouseEvent } from 'react';

import { css } from '@linaria/core';

import { focusRingVisible } from '../../utils/focus-ring';
import {
  handlePlaceholderHrefNavigate,
  resolveNavAriaCurrent,
  resolveNavCurrent,
} from '../../utils/nav-link';

type NavLinkOwnProps = {
  href?: string;
  active?: boolean;
  onClick?: (event: MouseEvent<HTMLElement>) => void;
};

type NavLinkProps<T extends ElementType = 'a'> = NavLinkOwnProps & {
  as?: T;
} & Omit<ComponentPropsWithRef<T>, keyof NavLinkOwnProps | 'as'>;

const link = css`
  font-size: var(--haze-text-sm);
  font-family: var(--haze-font-sans);
  color: var(--haze-color-text-muted);
  text-decoration: none;
  padding: var(--haze-space-1) var(--haze-space-2);
  border-radius: var(--haze-radius-sm);
  cursor: pointer;
  transition: color var(--haze-duration-fast), background var(--haze-duration-fast);

  &:hover {
    color: var(--haze-color-text);
    background: var(--haze-color-bg-muted);
  }

`;

const activeLink = css`
  color: var(--haze-color-primary);
  font-weight: var(--haze-weight-medium);
`;

export default function NavLink<T extends ElementType = 'a'>({
  href = '#',
  active,
  as,
  className,
  'aria-current': ariaCurrent,
  onClick,
  children,
  ...rest
}: NavLinkProps<T>) {
  const Tag = (as ?? 'a');
  const isActive = resolveNavCurrent(active, ariaCurrent);

  return (
    <Tag
      data-slot='nav-link'
      x-class={[link, focusRingVisible, isActive && activeLink, className]}
      href={href}
      aria-current={resolveNavAriaCurrent(isActive, ariaCurrent)}
      {...rest}
      onClick={handlePlaceholderHrefNavigate(href, onClick)}
    >
      {children}
    </Tag>
  );
}

export type { NavLinkOwnProps, NavLinkProps };
