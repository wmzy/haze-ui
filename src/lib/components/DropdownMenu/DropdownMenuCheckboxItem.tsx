import {
  MenuCheckboxItemImpl,
  type MenuCheckboxItemStateProps,
  type MenuItemChromeProps,
} from '../../utils/menu-item-parts';

import { useDropdownMenuContext } from './DropdownMenuContext';

type DropdownMenuCheckboxItemProps = MenuCheckboxItemStateProps &
  MenuItemChromeProps;

export default function DropdownMenuCheckboxItem({
  checked,
  onCheckedChange,
  disabled,
  danger,
  icon,
  kbdLabel,
  className,
  children,
}: DropdownMenuCheckboxItemProps) {
  const classNames = useDropdownMenuContext().classNames;
  return (
    <MenuCheckboxItemImpl
      skin='popup'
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

export type { DropdownMenuCheckboxItemProps };
