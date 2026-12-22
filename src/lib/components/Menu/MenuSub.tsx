import type { ReactNode } from 'react';
import type { ControlOrValue } from 'react-use-control';

import { SubmenuShell } from '../../utils/submenu';

import { useMenuClassNames } from './MenuContext';

type MenuSubProps = {
  open?: ControlOrValue<boolean>;
  onOpenChange?: (open: boolean) => void;
  className?: string;
  children: ReactNode;
};

export default function MenuSub({
  open,
  onOpenChange,
  className,
  children,
}: MenuSubProps) {
  const classNames = useMenuClassNames();
  return (
    <SubmenuShell
      open={open}
      onOpenChange={onOpenChange}
      familyClass={classNames?.sub}
      className={className}
    >
      {children}
    </SubmenuShell>
  );
}

export type { MenuSubProps };
