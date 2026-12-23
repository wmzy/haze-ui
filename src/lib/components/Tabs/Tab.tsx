import type {
  ComponentPropsWithRef,
  ElementType,
  KeyboardEvent as ReactKeyboardEvent,
  MouseEvent,
  MouseEvent as ReactMouseEvent,
  ReactNode,
} from 'react';

import { css } from '@linaria/core';

import { focusRingVisible } from '../../utils/focus-ring';
import { srOnly } from '../../utils/sr-only';

import { useStrings } from '../LocaleProvider';

import { useTabsContext } from './TabsContext';
import { tabVariants } from './tabs-styles';

type TabStatus = 'dirty' | 'error' | 'syncing';

type TabOwnProps = {
  value: string;
  icon?: ReactNode;
  status?: TabStatus;
  statusLabel?: ReactNode;
  disabled?: boolean;
  onClick?: (event: MouseEvent<HTMLElement>) => void;
  closable?: boolean;
  closeLabel?: string;
  onClose?: (
    event: ReactMouseEvent<HTMLSpanElement> | ReactKeyboardEvent<HTMLDivElement>
  ) => void;
  className?: string;
  children: ReactNode;
};

type TabProps<T extends ElementType = 'button'> = TabOwnProps & {
  as?: T;
} & Omit<ComponentPropsWithRef<T>, keyof TabOwnProps | 'as' | 'type'>;

const base = css`
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  gap: var(--haze-space-2);
  padding: var(--haze-space-2) var(--haze-space-4);
  position: relative;
  border: none;
  background: transparent;
  color: var(--haze-color-text-muted);
  font-family: var(--haze-font-sans);
  font-size: var(--haze-text-sm);
  font-weight: var(--haze-weight-medium);
  cursor: pointer;
  transition:
    color var(--haze-duration-fast),
    border-color var(--haze-duration-fast),
    background-color var(--haze-duration-fast),
    box-shadow var(--haze-duration-fast);

  flex: 0 1 auto;
  min-width: calc(var(--haze-space-8) * 2);
  max-width: calc(var(--haze-space-16) * 4);
  overflow: hidden;
  white-space: nowrap;

  &:hover {
    color: var(--haze-color-text);
  }

  @media (pointer: coarse) {
    min-block-size: var(--haze-space-10);
  }

  @media (forced-colors: active) {
    &:focus-visible {
      outline-offset: -2px;
    }
  }
`;

const activeFloor = css`
  min-width: calc(var(--haze-space-10) * 3);
`;

const disabledClass = css`
  cursor: not-allowed;

  &[disabled],
  &[aria-disabled='true'] {
    color: var(--haze-color-text-muted);
  }

  &:hover:disabled,
  &:hover[aria-disabled='true'] {
    color: var(--haze-color-text-muted);
  }
`;

const iconSlot = css`
  display: inline-flex;
  align-items: center;
  flex: none;

  & svg {
    width: 1em;
    height: 1em;
  }
`;

const statusDot = css`
  display: inline-block;
  flex: none;
  width: var(--haze-space-2);
  height: var(--haze-space-2);
  border-radius: var(--haze-radius-full);
`;

const statusDotVariants = {
  dirty: css`
    background: var(--haze-color-text-secondary);
  `,
  error: css`
    background: var(--haze-color-danger);
  `,
  syncing: css`
    background: var(--haze-color-primary);
  `,
} as const;

const labelContent = css`
  display: inline-flex;
  align-items: center;
  gap: var(--haze-space-2);
  min-width: 0;
  overflow: hidden;
`;

const closeGlyph = css`
  box-sizing: border-box;
  position: absolute;
  top: 50%;
  inset-inline-end: var(--haze-space-4);
  transform: translateY(-50%);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: var(--haze-space-6);
  height: var(--haze-space-6);
  border-radius: var(--haze-radius-sm);
  color: var(--haze-color-text-muted);
  font-family: var(--haze-font-sans);
  font-size: var(--haze-text-lg);
  line-height: 1;
  cursor: pointer;

  &:hover {
    background: var(--haze-color-bg-muted);
    color: var(--haze-color-text);
  }
`;

const closablePad = css`
  padding-inline-end: calc(
    var(--haze-space-4) + var(--haze-space-6) + var(--haze-space-2)
  );
`;

const STATUS_STRING_KEYS: Record<TabStatus, 'statusDirty' | 'statusError' | 'statusSyncing'> = {
  dirty: 'statusDirty',
  error: 'statusError',
  syncing: 'statusSyncing',
};

export function TabStatusDot({ status }: { status: TabStatus }) {
  return (
    <span
      data-slot='tab-status-dot'
      aria-hidden='true'
      x-class={[statusDot, statusDotVariants[status]]}
    />
  );
}

export default function Tab<T extends ElementType = 'button'>({
  value,
  icon,
  status,
  statusLabel,
  closable = false,
  closeLabel,
  onClose,
  disabled = false,
  as,
  className,
  children,
  onClick,
  ...rest
}: TabProps<T>) {
  const { value: current, setValue, variant, classNames } = useTabsContext();
  const strings = useStrings('tabs');
  const isActive = current === value;
  const skin = tabVariants[variant];

  const Tag = (as ?? 'button');
  const isNativeButton = as === undefined || as === 'button';

  const handleClose = (event: ReactMouseEvent<HTMLSpanElement>) => {
    event.stopPropagation();
    onClose?.(event);
  };

  const select = () => {
    if (!disabled) setValue(value);
  };

  const handleClick = (event: MouseEvent<HTMLElement>) => {
    onClick?.(event);
    select();
  };

  const content = (
    <>
      {icon !== undefined && (
        <span data-slot='icon' aria-hidden='true' x-class={iconSlot}>
          {icon}
        </span>
      )}
      {children}
      {status !== undefined && (
        <>
          <TabStatusDot status={status} />
          <span x-class={srOnly}>
            {statusLabel ?? strings[STATUS_STRING_KEYS[status]]}
          </span>
        </>
      )}
    </>
  );

  if (!closable) {
    return (
      <Tag
        {...(isNativeButton
          ? { type: 'button' as const, disabled }
          : { 'aria-disabled': disabled || undefined })}
        data-slot='tab'
        data-variant={variant}
        role='tab'
        aria-selected={isActive}
        aria-controls={`tabpanel-${value}`}
        tabIndex={isActive ? 0 : -1}
        data-haze-tab-value={value}
        x-class={[
          base,
          focusRingVisible,
          skin.idle,
          isActive && activeFloor,
          isActive && skin.active,
          disabled && disabledClass,
          className,
          classNames?.tab,
        ]}
        {...rest}
        onClick={handleClick}
      >
        {content}
      </Tag>
    );
  }

  const handleTabKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      setValue(value);
      return;
    }
    if (event.key === 'Delete') {
      event.preventDefault();
      onClose?.(event);
    }
  };

  return (
    <div
      data-slot='tab'
      data-variant={variant}
      role='tab'
      aria-selected={isActive}
      aria-disabled={disabled || undefined}
      aria-controls={`tabpanel-${value}`}
      tabIndex={isActive ? 0 : -1}
      data-haze-tab-value={value}
      x-class={[
        base,
        focusRingVisible,
        skin.idle,
        isActive && activeFloor,
        isActive && skin.active,
        disabled && disabledClass,
        closablePad,
        className,
        classNames?.tab,
      ]}
      {...rest}
      onKeyDown={handleTabKeyDown}
      onClick={handleClick}
    >
      <span data-slot='tab-label' x-class={labelContent}>
        {content}
      </span>
      <span
        role='button'
        data-slot='tab-close'
        aria-label={closeLabel ?? strings.close}
        x-class={closeGlyph}
        onClick={handleClose}
      >
        <span aria-hidden='true'>×</span>
      </span>
    </div>
  );
}

export type { TabOwnProps, TabProps, TabStatus };
