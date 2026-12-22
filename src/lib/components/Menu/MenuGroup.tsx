import { MenuGroupImpl, type MenuGroupBaseProps } from '../../utils/menu-item-parts';

import { useMenuClassNames } from './MenuContext';

type MenuGroupProps = MenuGroupBaseProps;

export default function MenuGroup({ label, className, children }: MenuGroupProps) {
  const classNames = useMenuClassNames();
  return (
    <MenuGroupImpl familyClass={classNames?.group} label={label} className={className}>
      {children}
    </MenuGroupImpl>
  );
}

export type { MenuGroupProps };
