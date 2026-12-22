import type { ReactNode, ComponentPropsWithoutRef } from 'react';
import type { ControlOrValue } from 'react-use-control';

import { useControl } from 'react-use-control';
import { css } from '@linaria/core';
import { useId } from 'react';

import Button from '../Button/Button';
import { useStrings } from '../LocaleProvider';

import { dangerRemapTokens } from '../../utils/danger-remap';
import { dialogBackdrop, dialogPanelDeltas, dialogPanelMotion } from '../../utils/dialog-skin';
import { panelSurface } from '../../utils/panel-skin';
import { useNativeDialogShell } from '../../utils/native-dialog';

type ConfirmDialogProps = {
  open?: ControlOrValue<boolean>;
  onClose?: () => void;
  onConfirm?: () => void;
  onCancel?: () => void;
  title?: ReactNode;
  children?: ReactNode;
  confirmText?: string;
  cancelText?: string;
  variant?: 'default' | 'danger';
  className?: string;
} & Omit<
  ComponentPropsWithoutRef<'dialog'>,
  'children' | 'title' | 'open' | 'onClose' | 'onCancel'
>;

const header = css`
  margin-bottom: var(--haze-space-4);
  font-size: var(--haze-text-lg);
  font-weight: var(--haze-weight-semibold);
`;

const body = css`
  margin-bottom: var(--haze-space-6);
  font-size: var(--haze-text-sm);
  color: var(--haze-color-text-muted);
  line-height: var(--haze-leading-relaxed);
`;

const footer = css`
  display: flex;
  justify-content: flex-end;
  gap: var(--haze-space-3);
`;


export default function ConfirmDialog({
  open: openControl,
  onClose,
  onConfirm,
  onCancel,
  title,
  children,
  confirmText,
  cancelText,
  variant = 'default',
  className,
  ...rest
}: ConfirmDialogProps) {
  const [open, setOpen] = useControl(openControl, false);
  const strings = useStrings('confirmDialog');
  const confirmLabel = confirmText ?? strings.confirm;
  const cancelLabel = cancelText ?? strings.cancel;
  const {setDialogRef, dialogProps} = useNativeDialogShell({
    open,
    setOpen,
    viewTransition: false,
    onClose,
    keepMounted: false,
  });
  const titleId = `haze-confirm-title-${useId()}`;

  const handleCancel = () => {
    onCancel?.();
    setOpen(false);
  };

  const handleConfirm = () => {
    onConfirm?.();
    setOpen(false);
  };

  return (
    <dialog
      ref={setDialogRef}
      data-slot='content'
      {...dialogProps}
      aria-labelledby={title !== undefined ? titleId : undefined}
      x-class={[panelSurface, dialogPanelDeltas, dialogPanelMotion, dialogBackdrop, className]}
      {...rest}
    >
      {title && (
        <div id={titleId} data-slot='title' x-class={[header]}>
          {title}
        </div>
      )}
      <div data-slot='description' x-class={[body]}>{children}</div>
      <div data-slot='footer' x-class={[footer]}>
        <Button
          data-slot='cancel-button'
          variant='outline'
          size='md'
          onClick={handleCancel}
        >
          {cancelLabel}
        </Button>
        <Button
          data-slot='confirm-button'
          variant='solid'
          size='md'
          className={variant === 'danger' ? dangerRemapTokens : undefined}
          onClick={handleConfirm}
        >
          {confirmLabel}
        </Button>
      </div>
    </dialog>
  );
}

export type { ConfirmDialogProps };
