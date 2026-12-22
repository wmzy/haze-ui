import type { ReactNode } from 'react';

import {
  MenuRadioGroupImpl,
  type MenuRadioGroupBaseProps,
} from '../../utils/menu-item-parts';

import { useDropdownMenuContext } from './DropdownMenuContext';

type DropdownMenuRadioGroupProps = MenuRadioGroupBaseProps & {
  children: ReactNode;
};

export default function DropdownMenuRadioGroup({
  value,
  onValueChange,
  label,
  className,
  children,
}: DropdownMenuRadioGroupProps) {
  const classNames = useDropdownMenuContext().classNames;
  return (
    <MenuRadioGroupImpl
      familyClass={classNames?.group}
      value={value}
      onValueChange={onValueChange}
      label={label}
      className={className}
    >
      {children}
    </MenuRadioGroupImpl>
  );
}

export type { DropdownMenuRadioGroupProps };
