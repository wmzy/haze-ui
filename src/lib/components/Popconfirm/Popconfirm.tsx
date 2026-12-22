import type {
  ComponentPropsWithoutRef,
  KeyboardEvent as ReactKeyboardEvent,
  ReactNode,
  Ref,
} from 'react';
import type { ControlOrValue } from 'react-use-control';
import type { FloatingPlacement } from '../../utils/floating';

import { css } from '@linaria/core';
import { useId, useRef, useState } from 'react';
import { useControl } from 'react-use-control';

import { classnames } from '../../utils/classnames';
import { dangerRemapTokens } from '../../utils/danger-remap';
import {
  FloatingPanel,
  FloatingTriggerSpan,
  useFloating,
  useFloatingHandle,
} from '../../utils/floating';
import { useFocusScope } from '../../utils/focus-scope';
import { floatingPairHost, panelSurface } from '../../utils/panel-skin';
import { useMergedRefs } from '../../utils/refs';
import { useFocusWhenShown } from '../../utils/use-focus-when-shown';
import Button from '../Button/Button';
import { useStrings } from '../LocaleProvider';

type PopconfirmHandle = {
  open: () => void;
  close: () => void;
  focusTrigger: () => void;
};

type PopconfirmPlacement = Exclude<FloatingPlacement, 'point'>;

type PopconfirmProps = {
  title?: ReactNode;
  description?: ReactNode;
  okText?: string;
  cancelText?: string;
  okVariant?: 'primary' | 'danger';
  icon?: ReactNode;
  onConfirm?: () => void | Promise<unknown>;
  onCancel?: () => void | Promise<unknown>;
  placement?: PopconfirmPlacement;
  open?: ControlOrValue<boolean>;
  disabled?: boolean;
  className?: string;
  children: ReactNode;
  ref?: Ref<PopconfirmHandle>;
} & Omit<ComponentPropsWithoutRef<'div'>, 'children' | 'title' | 'className'>;

const triggerDisabled = css`
  &[aria-disabled='true'] {
    opacity: 0.5;
    cursor: not-allowed;
    pointer-events: none;
  }
`;

const panelDeltas = css`
  padding: var(--haze-space-4);
  min-width: var(--haze-popconfirm-min-width, 220px);
  max-width: var(--haze-popconfirm-max-width, 320px);
`;

const body = css`
  display: flex;
  align-items: flex-start;
  gap: var(--haze-space-2);
`;

const iconSlot = css`
  display: inline-flex;
  flex-shrink: 0;
  line-height: var(--haze-leading-normal);
`;

const textColumn = css`
  display: flex;
  flex-direction: column;
  gap: var(--haze-space-1);
  min-width: 0;
`;

const titleStyle = css`
  font-weight: var(--haze-weight-semibold);
  line-height: var(--haze-leading-normal);
  color: var(--haze-color-text);
`;

const descriptionStyle = css`
  color: var(--haze-color-text-muted);
  line-height: var(--haze-leading-normal);
`;

const actions = css`
  display: flex;
  justify-content: flex-end;
  gap: var(--haze-space-2);
  margin-top: var(--haze-space-4);
`;


function isThenable(value: unknown): value is PromiseLike<unknown> {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as PromiseLike<unknown>).then === 'function'
  );
}

export default function Popconfirm({
  title,
  description,
  okText,
  cancelText,
  okVariant = 'primary',
  icon,
  onConfirm,
  onCancel,
  placement = 'top',
  open: openControl,
  disabled = false,
  className,
  children,
  ref,
  ...rest
}: PopconfirmProps) {
  const [open, setOpen] = useControl(openControl, false);
  const [pending, setPending] = useState<'ok' | 'cancel' | null>(null);
  const strings = useStrings('confirmDialog');
  const okLabel = okText ?? strings.confirm;
  const cancelLabel = cancelText ?? strings.cancel;
  const id = useId();
  const titleId = `haze-popconfirm-title-${id}`;
  const descriptionId = `haze-popconfirm-description-${id}`;

  const triggerRef = useRef<HTMLSpanElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const floating = useFloating({
    open,
    setOpen,
    triggerRef,
    panelRef,
    animated: true,
  });

  const setScope = useFocusScope({ enabled: open, autoFocus: false });
  const setPanelRef = useMergedRefs(panelRef, setScope);

  useFloatingHandle({ ref, setOpen, triggerRef, disabled });

  const runAction = (which: 'ok' | 'cancel') => {
    if (pending === which) return;
    const result = (which === 'ok' ? onConfirm : onCancel)?.();
    if (!isThenable(result)) {
      setOpen(false);
      return;
    }
    setPending(which);
    void result.then(
      () => {
        setPending(null);
        setOpen(false);
      },
      () => {
        setPending(null);
      }
    );
  };

  useFocusWhenShown(open && floating.shown, () => panelRef.current);

  const handlePanelKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      runAction('cancel');
      return;
    }
    if (event.key === 'Enter' && event.target === event.currentTarget) {
      event.preventDefault();
      runAction('ok');
    }
  };

  return (
    <span data-slot='popconfirm' x-class={[floatingPairHost]}>
      <FloatingTriggerSpan
        ref={triggerRef}
        behavior={floating}
        open={open}
        controlsId={id}
        haspopup='dialog'
        disabled={disabled}
        className={triggerDisabled}
        onEscape={() => runAction('cancel')}
      >
        {children}
      </FloatingTriggerSpan>
      <FloatingPanel
        ref={setPanelRef}
        behavior={floating}
        placement={placement}
        visualClass={panelSurface}
        className={classnames(panelDeltas, className)}
        {...rest}
        id={id}
        role='dialog'
        tabIndex={-1}
        aria-labelledby={title !== undefined ? titleId : undefined}
        aria-describedby={description !== undefined ? descriptionId : undefined}
        onKeyDown={handlePanelKeyDown}
      >
        <div data-slot='body' x-class={[body]}>
          {icon !== undefined && (
            <span data-slot='icon' x-class={[iconSlot]}>
              {icon}
            </span>
          )}
          {(title !== undefined || description !== undefined) && (
            <div data-slot='text' x-class={[textColumn]}>
              {title !== undefined && (
                <div id={titleId} data-slot='title' x-class={[titleStyle]}>
                  {title}
                </div>
              )}
              {description !== undefined && (
                <div
                  id={descriptionId}
                  data-slot='description'
                  x-class={[descriptionStyle]}
                >
                  {description}
                </div>
              )}
            </div>
          )}
        </div>
        <div data-slot='actions' x-class={[actions]}>
          <Button
            data-slot='cancel'
            variant='outline'
            size='sm'
            loading={pending === 'cancel'}
            onClick={() => runAction('cancel')}
          >
            {cancelLabel}
          </Button>
          <Button
            data-slot='ok'
            variant='solid'
            size='sm'
            className={okVariant === 'danger' ? dangerRemapTokens : undefined}
            loading={pending === 'ok'}
            onClick={() => runAction('ok')}
          >
            {okLabel}
          </Button>
        </div>
      </FloatingPanel>
    </span>
  );
}

export type { PopconfirmProps, PopconfirmHandle, PopconfirmPlacement };
