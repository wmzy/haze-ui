import { MenuItemImpl, type MenuItemImplOwnProps } from '../../utils/menu-item-parts';

import { useDropdownMenuContext } from './DropdownMenuContext';

type DropdownMenuItemProps = Omit<MenuItemImplOwnProps, 'skin' | 'familyClass'>;

export default function DropdownMenuItem({
  children,
  onClick,
  disabled,
  danger = false,
  icon,
  kbdLabel,
  className,
}: DropdownMenuItemProps) {
  const { setOpen, triggerRef, classNames } = useDropdownMenuContext();

  const handleClick = () => {
    if (disabled) return;
    onClick?.();
    setOpen(false);
    triggerRef.current?.focus();
  };

  return (
    <MenuItemImpl
      skin='popup'
      familyClass={classNames?.item}
      disabled={disabled}
      danger={danger}
      icon={icon}
      kbdLabel={kbdLabel}
      className={className}
      onClick={handleClick}
    >
      {children}
    </MenuItemImpl>
  );
}

export type { DropdownMenuItemProps };
