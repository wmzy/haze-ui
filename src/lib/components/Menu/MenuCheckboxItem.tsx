import {
  MenuCheckboxItemImpl,
  type MenuCheckboxItemStateProps,
  type MenuItemChromeProps,
} from '../../utils/menu-item-parts';

import { useMenuClassNames } from './MenuContext';

type MenuCheckboxItemProps = MenuCheckboxItemStateProps & MenuItemChromeProps;

export default function MenuCheckboxItem({
  checked,
  onCheckedChange,
  disabled,
  danger,
  icon,
  kbdLabel,
  className,
  children,
}: MenuCheckboxItemProps) {
  const classNames = useMenuClassNames();
  return (
    <MenuCheckboxItemImpl
      skin='menu'
      familyClass={classNames?.checkboxItem}
      checked={checked}
      onCheckedChange={onCheckedChange}
      disabled={disabled}
      danger={danger}
      icon={icon}
      kbdLabel={kbdLabel}
      className={className}
    >
      {children}
    </MenuCheckboxItemImpl>
  );
}

export type { MenuCheckboxItemProps };
