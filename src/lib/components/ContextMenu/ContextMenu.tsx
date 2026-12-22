import type { ReactNode, Ref } from 'react';
import type { ControlOrValue } from 'react-use-control';
import type { ContextMenuClassNames } from './ContextMenuContext';

import { useCallback, useRef, useState } from 'react';
import { css } from '@linaria/core';
import { useControl } from 'react-use-control';

import { useFloating, useOpenWithChange } from '../../utils/floating';
import { useMergedRefs } from '../../utils/refs';

import { ContextMenuProvider } from './ContextMenuContext';

type ContextMenuProps = {
  open?: ControlOrValue<boolean>;
  onOpenChange?: (open: boolean) => void;
  children: ReactNode;
  classNames?: ContextMenuClassNames;
  className?: string;
  ref?: Ref<HTMLDivElement>;
};

const wrapper = css`
  position: relative;
  display: inline-block;
`;

export default function ContextMenu({
  open: openControl,
  onOpenChange,
  children,
  classNames,
  className,
  ref,
}: ContextMenuProps) {
  const [open, setOpen] = useControl(openControl, false);
  const [x, setX] = useState(0);
  const [y, setY] = useState(0);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  const handleSetOpen = useOpenWithChange(open, setOpen, onOpenChange);

  const setPosition = useCallback((px: number, py: number) => {
    setX(px);
    setY(py);
  }, []);

  const floating = useFloating({
    open,
    setOpen: handleSetOpen,
    triggerRef: wrapperRef,
    panelRef: contentRef,
    animated: true,
  });

  const setWrapperRef = useMergedRefs(wrapperRef, ref);

  return (
    <ContextMenuProvider
      value={{
        open,
        setOpen: handleSetOpen,
        x,
        y,
        setPosition,
        contentRef,
        floating,
        classNames,
      }}
    >
      <div
        ref={setWrapperRef}
        data-slot='context-menu'
        x-class={[wrapper, classNames?.root, className]}
      >
        {children}
      </div>
    </ContextMenuProvider>
  );
}

export type { ContextMenuProps };
