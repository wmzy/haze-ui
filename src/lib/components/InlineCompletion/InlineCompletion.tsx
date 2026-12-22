import type { ComponentPropsWithoutRef, Ref } from 'react';
import type { ControlOrValue } from 'react-use-control';

import { useEffect, useId, useRef, useState } from 'react';
import { useControl } from 'react-use-control';
import { css } from '@linaria/core';

import { useMergedRefs } from '../../utils/refs';
import { srOnly } from '../../utils/sr-only';
import { fieldChrome, focusWithinRing } from '../../utils/field-skin';

import { useStrings } from '../LocaleProvider';

type InlineCompletionProps = {
  suggestion?: string;
  value?: ControlOrValue<string>;
  onAccept?: () => void;
  onDismiss?: () => void;
  multiline?: boolean;
  placeholder?: string;
  disabled?: boolean;
  hint?: string;
  rows?: number;
  onChange?: ComponentPropsWithoutRef<'input'>['onChange'];
  className?: string;
  ref?: Ref<HTMLInputElement | HTMLTextAreaElement>;
} & Omit<
  ComponentPropsWithoutRef<'input'>,
  'value' | 'onChange' | 'size' | 'defaultValue'
>;

const wrapper = css`
  position: relative;
  display: flex;
  font-family: var(--haze-font-mono);
  transition:
    border-color var(--haze-duration-fast),
    box-shadow var(--haze-duration-fast);
`;

const host = css`
  position: relative;
  flex: 1;
  min-width: 0;
  width: 100%;
  border: none;
  outline: none;
  background: transparent;
  color: var(--haze-color-text);
  font-family: var(--haze-font-mono);
  font-size: var(--haze-text-sm);
  line-height: var(--haze-leading-normal);
  padding: var(--haze-space-2) var(--haze-space-3);
  resize: vertical;

  &::placeholder {
    color: var(--haze-color-text-muted);
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const ghost = css`
  position: absolute;
  inset: 0;
  padding: var(--haze-space-2) var(--haze-space-3);
  font-family: var(--haze-font-mono);
  font-size: var(--haze-text-sm);
  line-height: var(--haze-leading-normal);
  white-space: pre;
  overflow: hidden;
  pointer-events: none;
  color: var(--haze-color-text-muted);
`;

const ghostMultiline = css`
  white-space: pre-wrap;
  overflow-wrap: break-word;
`;

const ghostTyped = css`
  color: transparent;
`;

export default function InlineCompletion({
  suggestion,
  value: valueControl,
  onAccept,
  onDismiss,
  multiline = false,
  placeholder,
  disabled,
  hint,
  rows,
  className,
  ref,
  onChange,
  onFocus,
  onBlur,
  onKeyDown,
  'aria-describedby': ariaDescribedby,
  ...rest
}: InlineCompletionProps) {
  const strings = useStrings('inlineCompletion');
  const resolvedHint = hint ?? strings.hint;
  const [value, setValue] = useControl(valueControl, '');
  const [focused, setFocused] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const ghostRef = useRef<HTMLDivElement>(null);
  const hostRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null);
  const hintId = useId();

  const prevSuggestionRef = useRef(suggestion);
  useEffect(() => {
    if (prevSuggestionRef.current !== suggestion) {
      prevSuggestionRef.current = suggestion;
      setDismissed(false);
    }
  }, [suggestion]);

  const hasSuggestion = suggestion !== undefined && suggestion !== '';
  const active = hasSuggestion && !dismissed && focused;
  const describedBy = active
    ? [ariaDescribedby, hintId].filter(Boolean).join(' ')
    : ariaDescribedby;

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setValue(e.target.value);
    onChange?.(e as React.ChangeEvent<HTMLInputElement>);
  };

  const syncGhostScroll = () => {
    const hostEl = hostRef.current;
    const ghostEl = ghostRef.current;
    if (!hostEl || !ghostEl) return;
    ghostEl.scrollTop = hostEl.scrollTop;
    ghostEl.scrollLeft = hostEl.scrollLeft;
  };

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    if (active) {
      if (e.key === 'Tab' && !e.altKey && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        setValue((prev) => prev + suggestion);
        setDismissed(true);
        onAccept?.();
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        setDismissed(true);
        onDismiss?.();
        return;
      }
    }
    onKeyDown?.(e as React.KeyboardEvent<HTMLInputElement>);
  };

  const setHostRef = useMergedRefs(hostRef, ref);
  const sharedHandlers = {
    ref: setHostRef,
    value,
    onChange: handleChange,
    onFocus: (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setFocused(true);
      onFocus?.(e as React.FocusEvent<HTMLInputElement>);
    },
    onBlur: (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setFocused(false);
      onBlur?.(e as React.FocusEvent<HTMLInputElement>);
    },
    onKeyDown: handleKeyDown,
    onScroll: syncGhostScroll,
    placeholder,
    disabled,
    'aria-describedby': describedBy,
  };

  return (
    <div data-slot='inline-completion' x-class={[fieldChrome, focusWithinRing, wrapper, className]}>
      {active && (
        <div
          ref={ghostRef}
          data-slot='ghost-text'
          aria-hidden='true'
          x-class={[ghost, multiline && ghostMultiline]}
        >
          <span x-class={[ghostTyped]}>{value}</span>
          <span>{suggestion}</span>
        </div>
      )}
      {multiline ? (
        <textarea
          data-slot='input'
          x-class={[host]}
          rows={rows ?? 3}
          {...sharedHandlers}
          {...(rest as ComponentPropsWithoutRef<'textarea'>)}
        />
      ) : (
        <input data-slot='input' x-class={[host]} {...sharedHandlers} {...rest} />
      )}
      {active && (
        <span id={hintId} x-class={[srOnly]}>
          {resolvedHint}
        </span>
      )}
    </div>
  );
}

export type { InlineCompletionProps };
