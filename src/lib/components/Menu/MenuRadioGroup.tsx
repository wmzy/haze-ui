import type { ReactNode } from 'react';

import {
  MenuRadioGroupImpl,
  type MenuRadioGroupBaseProps,
} from '../../utils/menu-item-parts';

import { useMenuClassNames } from './MenuContext';

type MenuRadioGroupProps = MenuRadioGroupBaseProps & {
  children: ReactNode;
};

export default function MenuRadioGroup({
  value,
  onValueChange,
  label,
  className,
  children,
}: MenuRadioGroupProps) {
  const classNames = useMenuClassNames();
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

export type { MenuRadioGroupProps };
