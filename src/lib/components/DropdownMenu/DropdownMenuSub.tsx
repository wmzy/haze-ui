import type { ReactNode } from 'react';
import type { ControlOrValue } from 'react-use-control';

import { SubmenuShell } from '../../utils/submenu';

import { useDropdownMenuContext } from './DropdownMenuContext';

type DropdownMenuSubProps = {
  open?: ControlOrValue<boolean>;
  onOpenChange?: (open: boolean) => void;
  className?: string;
  children: ReactNode;
};

export default function DropdownMenuSub({
  open,
  onOpenChange,
  className,
  children,
}: DropdownMenuSubProps) {
  const classNames = useDropdownMenuContext().classNames;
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

export type { DropdownMenuSubProps };
