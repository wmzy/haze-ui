import type {
  ComponentPropsWithoutRef,
  KeyboardEvent as ReactKeyboardEvent,
  ReactNode,
} from 'react';

import {css} from '@linaria/core';

import {moveFocusInAxis} from '../../utils/menuKeyboard';

import {useNavigationMenuContext} from './NavigationMenuContext';

type NavigationMenuListProps = {
  className?: string;
  children?: ReactNode;
} & Omit<ComponentPropsWithoutRef<'ul'>, 'className' | 'children'>;

const TRIGGER_SELECTOR = '[data-haze-navigation-menu-trigger]:not([disabled])';

const list = css`
  display: flex;
  align-items: stretch;
  gap: var(--haze-space-1);
  margin: 0;
  padding: 0;
  list-style: none;
  border-bottom: 1px solid var(--haze-color-border);
`;

export default function NavigationMenuList({
  className,
  onKeyDown,
  children,
  ...rest
}: NavigationMenuListProps) {
  const {classNames} = useNavigationMenuContext();

  const moveFocus = (event: ReactKeyboardEvent<HTMLUListElement>) => {
    moveFocusInAxis(event, {
      container: event.currentTarget,
      orientation: 'horizontal',
      selector: TRIGGER_SELECTOR,
    });
  };

  return (
    <ul
      role='list'
      data-slot='list'
      x-class={[list, classNames?.list, className]}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        moveFocus(event);
      }}
      {...rest}
    >
      {children}
    </ul>
  );
}

export type {NavigationMenuListProps};
