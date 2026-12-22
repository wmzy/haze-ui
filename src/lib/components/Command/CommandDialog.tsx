import type { ReactNode } from 'react';
import type { ControlOrValue } from 'react-use-control';

import { css } from '@linaria/core';
import { useCallback, useEffect, useRef } from 'react';
import { useControl } from 'react-use-control';

import { useHotkeys } from '../../hooks/useHotkeys';
import { useOpenWithChange } from '../../utils/floating';
import Dialog from '../Dialog/Dialog';

import Command, { CommandInput } from './Command';

type CommandDialogProps = {
  open?: ControlOrValue<boolean>;
  onOpenChange?: (open: boolean) => void;
  hotkey?: string;
  title?: ReactNode;
  placeholder?: string;
  children: ReactNode;
  className?: string;
};

const panel = css`
  --haze-dialog-width: 640px;
  --haze-dialog-padding: 0;
  --haze-dialog-title-gap: 0;
`;

const panelTitle = css`
  box-sizing: border-box;
  padding: var(--haze-space-4) var(--haze-space-4) var(--haze-space-3);
  font-size: var(--haze-text-sm);
`;

const palette = css`
  --haze-command-width: none;
  --haze-command-border: none;
`;

export default function CommandDialog({
  open: openControl,
  onOpenChange,
  hotkey: hotkeySpec,
  title,
  placeholder,
  children,
  className,
}: CommandDialogProps) {
  const [open, setOpen, openCtrl] = useControl(openControl, false);
  const inputRef = useRef<HTMLInputElement>(null);

  const setTrackedOpen = useOpenWithChange(open, setOpen, onOpenChange);

  const toggle = useCallback(() => {
    setTrackedOpen(!open);
  }, [setTrackedOpen, open]);

  const closeOnSelect = useCallback(() => {
    setTrackedOpen(false);
  }, [setTrackedOpen]);

  useHotkeys(
    hotkeySpec !== undefined ? { [hotkeySpec]: toggle } : {},
    { enabled: hotkeySpec !== undefined, allowInInput: true }
  );

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  return (
    <Dialog
      open={openCtrl}
      onClose={() => onOpenChange?.(false)}
      title={title}
      classNames={{ root: panel, header: panelTitle }}
      className={className}
    >
      <Command className={palette} onItemSelect={closeOnSelect}>
        <CommandInput ref={inputRef} placeholder={placeholder} />
        {children}
      </Command>
    </Dialog>
  );
}

export type { CommandDialogProps };
