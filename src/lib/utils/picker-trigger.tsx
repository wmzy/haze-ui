/* eslint-disable react-refresh/only-export-components --
   internal primitives module (classes + glyphs + trigger component),
   not a fast-refresh boundary; consumers re-render through their own
   files. */
import type { ComponentPropsWithoutRef, ReactNode, Ref } from 'react';
import type { FloatingBehavior } from './floating';

import { css } from '@linaria/core';

import { pickerFieldInput } from './field-skin';
import { focusRingDeclarations } from './focus-ring-delta';


export const pickerTrigger = css`
  display: flex;
  align-items: center;
  width: 100%;
  border: 1px solid var(--haze-color-border);
  border-radius: var(--haze-radius-md);
  background: var(--haze-color-bg);
  color: var(--haze-color-text);
  font-family: var(--haze-font-sans);
  line-height: var(--haze-leading-normal);
  text-align: start;
  cursor: pointer;
  box-sizing: border-box;
  transition:
    border-color var(--haze-duration-fast),
    box-shadow var(--haze-duration-fast);

  &:focus-visible {
${focusRingDeclarations}
    border-color: var(--haze-color-primary);
  }
`;

export const pickerNativeSelect = css`
  display: block;
  width: 100%;
  border: 1px solid var(--haze-color-border);
  border-radius: var(--haze-radius-md);
  background: var(--haze-color-bg);
  color: var(--haze-color-text);
  font-family: var(--haze-font-sans);
  line-height: var(--haze-leading-normal);
  appearance: none;
  padding-inline-end: var(--haze-space-8);
  cursor: pointer;
  transition:
    border-color var(--haze-duration-fast),
    box-shadow var(--haze-duration-fast);

  &:hover {
    border-color: var(--haze-color-border-hover);
  }

  &:focus {
${focusRingDeclarations}
    border-color: var(--haze-color-primary);
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

export const pickerOverflowBadge = css`
  display: inline-flex;
  align-items: center;
  border-radius: var(--haze-radius-full);
  background: var(--haze-color-bg-muted);
  color: var(--haze-color-text-secondary);
  font-family: var(--haze-font-sans);
  font-size: var(--haze-text-xs);
  font-weight: var(--haze-weight-medium);
  line-height: 1;
  white-space: nowrap;
  padding: var(--haze-space-1) var(--haze-space-2);
  cursor: default;
`;

export const pickerPanelWidth = css`
  box-sizing: border-box;
  min-width: 100%;
  min-width: anchor-size(width);
`;

export const pickerListbox = css`
  max-height: 200px;
  overflow-y: auto;
  border: 1px solid var(--haze-color-border);
  border-radius: var(--haze-radius-md);
  background: var(--haze-color-bg);
  box-shadow: var(--haze-shadow-lg);
`;

export const pickerListboxVirtual = css`
  border: 1px solid var(--haze-color-border);
  border-radius: var(--haze-radius-md);
  background: var(--haze-color-bg);
  box-shadow: var(--haze-shadow-lg);
`;

export const PICKER_ROW_HEIGHT = 37;

export const pickerVirtualRow = css`
  height: 100%;
  box-sizing: border-box;
`;

export const pickerSearchInput = css`
  display: block;
  width: 100%;
  box-sizing: border-box;
  border: 1px solid var(--haze-color-border);
  border-radius: var(--haze-radius-sm);
  background: var(--haze-color-bg);
  color: var(--haze-color-text);
  font-family: var(--haze-font-sans);
  font-size: var(--haze-text-sm);
  line-height: var(--haze-leading-normal);
  padding: var(--haze-space-1) var(--haze-space-2);
  margin-block-end: var(--haze-space-2);

  &:focus {
${focusRingDeclarations}
    border-color: var(--haze-color-primary);
  }
`;

export const pickerLoadingBlock = css`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--haze-space-2);
  padding: var(--haze-space-3);
  color: var(--haze-color-text-secondary);
  font-family: var(--haze-font-sans);
  font-size: var(--haze-text-sm);
`;

export const pickerEmptyBlock = css`
  padding: var(--haze-space-3);
  color: var(--haze-color-text-muted);
  font-family: var(--haze-font-sans);
  font-size: var(--haze-text-sm);
  text-align: center;
`;

export const pickerGroupLabel = css`
  font-family: var(--haze-font-sans);
  font-size: var(--haze-text-xs);
  font-weight: var(--haze-weight-medium);
  color: var(--haze-color-text-muted);
`;

export const pickerOptionRow = css`
  display: flex;
  align-items: center;
  padding: var(--haze-space-1) var(--haze-space-3);
  font-family: var(--haze-font-sans);
  font-size: var(--haze-text-sm);
  color: var(--haze-color-text);
  cursor: pointer;

  &:hover:not([data-disabled]) {
    background: var(--haze-color-bg-subtle);
  }

  &:active:not([data-disabled]) {
    background: var(--haze-color-bg-muted);
  }

  &[data-disabled] {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

export const pickerOptionRowComfortable = css`
  padding: var(--haze-space-2) var(--haze-space-3);
  transition: background var(--haze-duration-fast);
`;

export const pickerOptionActive = css`
  background: var(--haze-color-bg-subtle);
`;

export const pickerOptionSelected = css`
  font-weight: var(--haze-weight-medium);
  color: var(--haze-color-primary);
`;

export const pickerCaret = css`
  display: inline-flex;
  flex-shrink: 0;
  color: var(--haze-color-text-muted);
`;

export const pickerNativeCaret = css`
  position: absolute;
  inset-inline-end: var(--haze-space-3);
  top: 50%;
  transform: translateY(-50%);
  pointer-events: none;

  select:disabled ~ & {
    opacity: 0.5;
  }
`;

export function pickerArrowOpen(
  open: boolean,
  setOpen: (next: boolean) => void,
  event: {
    readonly key: string;
    preventDefault: () => void;
  }
): void {
  if (!open && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
    event.preventDefault();
    setOpen(true);
  }
}

export function pickerOptionAria(
  id: string,
  open: boolean,
  items: readonly unknown[],
  highlightIndex: number
): {
  optionId: (index: number) => string;
  activeDescendant: string | undefined;
} {
  const optionId = (index: number) => `${id}-option-${index}`;
  return {
    optionId,
    activeDescendant:
      open && items[highlightIndex]
        ? optionId(highlightIndex)
        : undefined,
  };
}

export const ChevronDown = () => (
  <svg
    viewBox='0 0 12 12'
    width='12'
    height='12'
    fill='none'
    stroke='currentColor'
    strokeWidth='2'
    strokeLinecap='round'
    strokeLinejoin='round'
    aria-hidden='true'
    focusable='false'
  >
    <path d='M2 4l4 4 4-4' />
  </svg>
);

export const ChevronRight = () => (
  <svg
    viewBox='0 0 12 12'
    width='12'
    height='12'
    fill='none'
    stroke='currentColor'
    strokeWidth='2'
    strokeLinecap='round'
    strokeLinejoin='round'
    aria-hidden='true'
    focusable='false'
  >
    <path d='M4 2l4 4-4 4' />
  </svg>
);

type PickerCaretProps = {
  glyph?: ReactNode;
  className?: string;
} & Omit<ComponentPropsWithoutRef<'span'>, 'children' | 'className'>;

export function PickerCaret({ glyph, className, ...rest }: PickerCaretProps) {
  return (
    <span
      data-slot='icon'
      aria-hidden='true'
      x-class={[pickerCaret, className]}
      {...rest}
    >
      {glyph ?? <ChevronDown />}
    </span>
  );
}

type PickerTriggerProps = {
  behavior: FloatingBehavior;
  popup: 'listbox' | 'menu' | 'tree';
  open: boolean;
  controlsId: string;
  activeDescendant?: string;
  caretClassName?: string;
  className?: string;
  children?: ReactNode;
  ref?: Ref<HTMLButtonElement>;
} & Omit<
  ComponentPropsWithoutRef<'button'>,
  'type' | 'children' | 'className'
>;

export function PickerTrigger({
  behavior,
  popup,
  open,
  controlsId,
  activeDescendant,
  caretClassName,
  className,
  children,
  ref,
  ...rest
}: PickerTriggerProps) {
  return (
    <button
      {...rest}
      ref={ref}
      data-slot='trigger'
      type='button'
      style={behavior.triggerStyle}
      aria-haspopup={popup}
      aria-expanded={open}
      aria-controls={controlsId}
      aria-activedescendant={activeDescendant}
      onPointerDown={behavior.onTriggerPointerDown}
      onClick={behavior.onTriggerClick}
      x-class={[pickerTrigger, className]}
    >
      {children}
      <PickerCaret className={caretClassName} />
    </button>
  );
}

type PickerInputTriggerProps = {
  behavior: FloatingBehavior;
  popup?: 'dialog' | 'listbox' | 'menu' | 'tree';
  open: boolean;
  controlsId: string;
  className?: string;
  ref?: Ref<HTMLInputElement>;
} & Omit<
  ComponentPropsWithoutRef<'input'>,
  'type' | 'children' | 'className' | 'readOnly' | 'role'
>;

export function PickerInputTrigger({
  behavior,
  popup = 'dialog',
  open,
  controlsId,
  className,
  ref,
  ...rest
}: PickerInputTriggerProps) {
  return (
    <input
      {...rest}
      ref={ref}
      data-slot='input'
      readOnly
      style={behavior.triggerStyle}
      role='combobox'
      aria-haspopup={popup}
      aria-expanded={open}
      aria-controls={controlsId}
      onPointerDown={(event) => {
        if (event.currentTarget.disabled) return;
        behavior.onTriggerPointerDown();
      }}
      onClick={(event) => {
        if (event.currentTarget.disabled) return;
        behavior.onTriggerClick();
      }}
      x-class={[pickerFieldInput, className]}
    />
  );
}

type PickerPanelStateProps = {
  label: ReactNode;
  className?: string;
};

export function PickerPanelLoading({
  label,
  className,
  spinner,
}: PickerPanelStateProps & { spinner: ReactNode }) {
  return (
    <div data-slot='loading' x-class={[pickerLoadingBlock, className]}>
      {spinner}
      <span>{label}</span>
    </div>
  );
}

export function PickerPanelEmpty({ label, className }: PickerPanelStateProps) {
  return <div data-slot='empty' x-class={[pickerEmptyBlock, className]}>{label}</div>;
}
