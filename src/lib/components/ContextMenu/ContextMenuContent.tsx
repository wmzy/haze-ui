import type { ReactNode } from 'react';

import { css } from '@linaria/core';

import { classnames } from '../../utils/classnames';
import { FloatingPanel } from '../../utils/floating';
import { useMenuPanelWiring } from '../../utils/menu-panel';
import { menuPanel } from '../../utils/menu-skins';

import { useContextMenuContext } from './ContextMenuContext';

type ContextMenuContentProps = {
  children: ReactNode;
  className?: string;
};

const positioned = css`
  position: fixed;
  z-index: var(--haze-z-overlay);
`;

export default function ContextMenuContent({
  children,
  className,
}: ContextMenuContentProps) {
  const { open, setOpen, x, y, contentRef, floating, classNames } =
    useContextMenuContext();

  const { handleKeyDown, setPanelRef } = useMenuPanelWiring({
    open,
    onClose: () => setOpen(false),
    panelRef: contentRef,
    floating,
    focus: 'panel',
  });

  if (!open && floating.exited) return null;

  return (
    <FloatingPanel
      ref={setPanelRef}
      behavior={floating}
      role="menu"
      visualClass={`${menuPanel} ${positioned}`}
      className={classnames(className, classNames?.content)}
      style={{ left: x, top: y }}
      onKeyDown={handleKeyDown}
    >
      {children}
    </FloatingPanel>
  );
}

export type { ContextMenuContentProps };
