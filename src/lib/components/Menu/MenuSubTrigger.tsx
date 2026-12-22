import {
  MenuSubTriggerImpl,
  type MenuSubTriggerBaseProps,
} from '../../utils/menu-item-parts';

import { useMenuClassNames } from './MenuContext';

type MenuSubTriggerProps = MenuSubTriggerBaseProps;

export default function MenuSubTrigger({
  disabled = false,
  className,
  children,
}: MenuSubTriggerProps) {
  const classNames = useMenuClassNames();
  return (
    <MenuSubTriggerImpl
      skin='menu'
      familyClass={classNames?.subTrigger}
      disabled={disabled}
      className={className}
    >
      {children}
    </MenuSubTriggerImpl>
  );
}

export type { MenuSubTriggerProps };
