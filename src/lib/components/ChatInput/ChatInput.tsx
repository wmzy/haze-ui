import type { ControlOrValue } from 'react-use-control';

import { useCallback } from 'react';
import { useControl } from 'react-use-control';
import { css } from '@linaria/core';

import { useStrings } from '../LocaleProvider';
import { Button } from '../Button';
import { useAutosizeTextarea } from '../../hooks/useAutosizeTextarea';
import { fieldBareInner, focusWithinRing } from '../../utils/field-skin';

type ChatInputProps = {
  value?: ControlOrValue<string>;
  onSend?: (message: string) => void;
  generating?: boolean;
  onStop?: () => void;
  placeholder?: string;
  disabled?: boolean;
  maxLength?: number;
  className?: string;
};

const wrapper = css`
  display: flex;
  align-items: flex-end;
  gap: var(--haze-space-2);
  padding: var(--haze-space-3);
  border: 1px solid var(--haze-color-border);
  border-radius: var(--haze-radius-lg);
  background: var(--haze-color-bg);
  font-family: var(--haze-font-sans);
  transition: border-color var(--haze-duration-fast), box-shadow var(--haze-duration-fast);
`;

const textarea = css`
  flex: 1;
  resize: none;
  background: none;
  font-size: var(--haze-text-sm);
  line-height: var(--haze-leading-relaxed);
  min-height: 1.5rem;
  max-height: 10rem;
  padding: 0;
`;

const sendBtn = css`
  flex-shrink: 0;
  width: 2rem;
  height: 2rem;
`;

const StopGlyph = () => (
  <svg
    width='12'
    height='12'
    viewBox='0 0 12 12'
    fill='currentColor'
    aria-hidden='true'
    focusable='false'
  >
    <rect x='2' y='2' width='8' height='8' rx='1.5' />
  </svg>
);

export default function ChatInput({
  value: valueControl,
  onSend,
  generating = false,
  onStop,
  placeholder,
  disabled,
  maxLength,
  className,
}: ChatInputProps) {
  const [value, setValue] = useControl(valueControl, '');
  const strings = useStrings('chatInput');
  const chatStrings = useStrings('chat');
  const placeholderLabel = placeholder ?? strings.placeholder;
  const { ref: textareaRef, resize, reset } = useAutosizeTextarea();

  const handleSend = useCallback(() => {
    if (generating) {
      onStop?.();
      return;
    }
    const trimmed = value.trim();
    if (!trimmed || disabled) return;
    onSend?.(trimmed);
    setValue('');
    reset();
  }, [generating, onStop, value, disabled, onSend, setValue, reset]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setValue(e.target.value);
    resize();
  };

  return (
    <div data-slot='chat-input' x-class={[wrapper, focusWithinRing, className]}>
      <textarea
        ref={textareaRef}
        data-slot='input'
        x-class={[fieldBareInner, textarea]}
        value={value}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        placeholder={placeholderLabel}
        disabled={disabled}
        maxLength={maxLength}
        rows={1}
      />
      <Button
        data-slot={generating ? 'stop-button' : 'send-button'}
        variant='solid'
        size='md'
        square
        className={sendBtn}
        onClick={handleSend}
        disabled={disabled || (!generating && !value.trim())}
        aria-label={generating ? chatStrings.stopGeneration : strings.send}
      >
        {generating ? <StopGlyph /> : <>&uarr;</>}
      </Button>
    </div>
  );
}

export type { ChatInputProps };
