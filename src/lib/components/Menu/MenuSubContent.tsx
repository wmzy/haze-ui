/* eslint-disable react-hooks/refs -- submenu context exposes the panel ref and floating behavior; this component only forwards them to FloatingPanel ref/handlers. */
import type { ReactNode } from 'react';

import { classnames } from '../../utils/classnames';
import { FloatingPanel } from '../../utils/floating';
import { menuPanelLg } from '../../utils/menu-skins';
import { useSubmenuContext } from '../../utils/submenu';

import { useMenuClassNames } from './MenuContext';

type MenuSubContentProps = {
  className?: string;
  children: ReactNode;
};


export default function MenuSubContent({
  className,
  children,
}: MenuSubContentProps) {
  const classNames = useMenuClassNames();
  const sub = useSubmenuContext();
  return (
    <FloatingPanel
      ref={sub.contentRef}
      behavior={sub.floating}
      placement='right'
      id={sub.contentId}
      role='menu'
      visualClass={menuPanelLg}
      className={classnames(className, classNames?.subContent)}
      onKeyDown={sub.contentKeyDown}
    >
      {children}
    </FloatingPanel>
  );
}

export type { MenuSubContentProps };
