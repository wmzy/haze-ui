/* eslint-disable react-hooks/refs -- submenu context exposes the panel ref and floating behavior; this component only forwards them to FloatingPanel ref/handlers. */
import type { ReactNode } from 'react';

import { classnames } from '../../utils/classnames';
import { FloatingPanel } from '../../utils/floating';
import { menuPanel } from '../../utils/menu-skins';
import { useSubmenuContext } from '../../utils/submenu';

import { useDropdownMenuContext } from './DropdownMenuContext';

type DropdownMenuSubContentProps = {
  className?: string;
  children: ReactNode;
};


export default function DropdownMenuSubContent({
  className,
  children,
}: DropdownMenuSubContentProps) {
  const classNames = useDropdownMenuContext().classNames;
  const sub = useSubmenuContext();
  if (!sub.open && sub.floating.exited) return null;
  return (
    <FloatingPanel
      ref={sub.contentRef}
      behavior={sub.floating}
      placement='right'
      id={sub.contentId}
      role='menu'
      visualClass={menuPanel}
      className={classnames(className, classNames?.subContent)}
      onKeyDown={sub.contentKeyDown}
    >
      {children}
    </FloatingPanel>
  );
}

export type { DropdownMenuSubContentProps };
