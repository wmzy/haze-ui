import { useMenuRadioItem } from '../../utils/menuRadio';

import {
  MenuRadioItemImpl,
  type MenuItemChromeProps,
} from '../../utils/menu-item-parts';

import { useDropdownMenuContext } from './DropdownMenuContext';

type DropdownMenuRadioItemProps = {
  value: string;
} & MenuItemChromeProps;

export default function DropdownMenuRadioItem({
  value,
  disabled,
  danger,
  icon,
  kbdLabel,
  className,
  children,
}: DropdownMenuRadioItemProps) {
  const { checked, select } = useMenuRadioItem(value);
  const classNames = useDropdownMenuContext().classNames;
  return (
    <MenuRadioItemImpl
      skin='popup'
      familyClass={classNames?.radioItem}
      checked={checked}
      onSelect={select}
      disabled={disabled}
      danger={danger}
      icon={icon}
      kbdLabel={kbdLabel}
      className={className}
    >
      {children}
    </MenuRadioItemImpl>
  );
}

export type { DropdownMenuRadioItemProps };
