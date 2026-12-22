import type { ReactNode } from 'react';

import { useCallback } from 'react';

import { classnames } from '../../utils/classnames';
import { FloatingPanel, type FloatingPlacement } from '../../utils/floating';
import { getEnabledMenuItems } from '../../utils/menuKeyboard';
import { useMenuPanelWiring } from '../../utils/menu-panel';
import { menuPanel } from '../../utils/menu-skins';
import { useFocusWhenShown } from '../../utils/use-focus-when-shown';

import { useDropdownMenuContext } from './DropdownMenuContext';

type DropdownMenuContentProps = {
  children: ReactNode;
  align?: 'start' | 'center' | 'end';
  className?: string;
};

const alignments = {
  start: 'bottom',
  center: 'bottom-center',
  end: 'bottom-end',
} as const satisfies Record<string, FloatingPlacement>;

export default function DropdownMenuContent({
  children,
  align = 'start',
  className,
}: DropdownMenuContentProps) {
  const {
    open,
    setOpen,
    triggerRef,
    contentRef,
    contentId,
    focusRequestRef,
    floating,
    classNames,
  } = useDropdownMenuContext();

  const closeMenu = useCallback(() => {
    setOpen(false);
    triggerRef.current?.focus();
  }, [setOpen, triggerRef]);

  const { handleKeyDown, setPanelRef } = useMenuPanelWiring({
    open,
    onClose: closeMenu,
    panelRef: contentRef,
    floating,
    focus: 'none',
  });

  useFocusWhenShown(open && floating.shown, () => {
    const request = focusRequestRef.current;
    focusRequestRef.current = null;
    if (!request) return null;
    const items = getEnabledMenuItems(contentRef.current);
    return request === 'first' ? items[0] : items[items.length - 1];
  });

  if (!open && floating.exited) return null;

  return (
    <FloatingPanel
      ref={setPanelRef}
      behavior={floating}
      placement={alignments[align]}
      id={contentId}
      role="menu"
      visualClass={menuPanel}
      className={classnames(className, classNames?.content)}
      onKeyDown={handleKeyDown}
    >
      {children}
    </FloatingPanel>
  );
}

export type { DropdownMenuContentProps };
