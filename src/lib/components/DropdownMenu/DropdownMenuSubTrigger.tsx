import {
  MenuSubTriggerImpl,
  type MenuSubTriggerBaseProps,
} from '../../utils/menu-item-parts';

import { useDropdownMenuContext } from './DropdownMenuContext';

type DropdownMenuSubTriggerProps = MenuSubTriggerBaseProps;

export default function DropdownMenuSubTrigger({
  disabled = false,
  className,
  children,
}: DropdownMenuSubTriggerProps) {
  const classNames = useDropdownMenuContext().classNames;
  return (
    <MenuSubTriggerImpl
      skin='popup'
      familyClass={classNames?.subTrigger}
      disabled={disabled}
      className={className}
    >
      {children}
    </MenuSubTriggerImpl>
  );
}

export type { DropdownMenuSubTriggerProps };
