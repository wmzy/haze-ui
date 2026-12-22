import { MenuGroupImpl, type MenuGroupBaseProps } from '../../utils/menu-item-parts';

import { useDropdownMenuContext } from './DropdownMenuContext';

type DropdownMenuGroupProps = MenuGroupBaseProps;

export default function DropdownMenuGroup({
  label,
  className,
  children,
}: DropdownMenuGroupProps) {
  const classNames = useDropdownMenuContext().classNames;
  return (
    <MenuGroupImpl familyClass={classNames?.group} label={label} className={className}>
      {children}
    </MenuGroupImpl>
  );
}

export type { DropdownMenuGroupProps };
