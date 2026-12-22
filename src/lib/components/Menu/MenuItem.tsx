import type { ComponentPropsWithRef, ElementType } from 'react';

import {
  MenuItemImpl,
  type MenuItemChromeProps,
  type MenuItemImplOwnProps,
} from '../../utils/menu-item-parts';

import { useMenuClassNames } from './MenuContext';

type MenuItemOwnProps = {
  onSelect?: () => void;
} & MenuItemChromeProps;

type MenuItemProps<T extends ElementType = 'button'> = MenuItemOwnProps & {
  as?: T;
} & Omit<ComponentPropsWithRef<T>, keyof MenuItemOwnProps | 'as'>;

export default function MenuItem<T extends ElementType = 'button'>({
  onSelect,
  disabled = false,
  danger = false,
  icon,
  kbdLabel,
  className,
  children,
  as,
  ...rest
}: MenuItemProps<T>) {
  const classNames = useMenuClassNames();
  return (
    <MenuItemImpl<T>
      as={as}
      skin='menu'
      familyClass={classNames?.item}
      disabled={disabled}
      danger={danger}
      icon={icon}
      kbdLabel={kbdLabel}
      className={className}
      onClick={onSelect}
      {...(rest as Omit<ComponentPropsWithRef<T>, keyof MenuItemImplOwnProps | 'as'>)}
    >
      {children}
    </MenuItemImpl>
  );
}

export type { MenuItemOwnProps, MenuItemProps };
