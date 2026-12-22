import type { ComponentPropsWithoutRef, Ref } from 'react';

import { useState } from 'react';
import { css } from '@linaria/core';

import InputCore from '../Input/InputCore';
import { useStrings } from '../LocaleProvider';
import { Eye, EyeOff } from '../../icons';

type PasswordInputCoreProps = {
  value: string;
  onChange: (value: string) => void;
  onNativeChange?: ComponentPropsWithoutRef<'input'>['onChange'];
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  ref?: Ref<HTMLInputElement>;
} & Omit<ComponentPropsWithoutRef<'input'>, 'type' | 'value' | 'onChange' | 'size'>;

const toggle = css`
  pointer-events: auto;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: var(--haze-space-2);
  min-width: var(--haze-space-10);
  min-height: var(--haze-space-10);
  background: none;
  border: none;
  cursor: pointer;
  color: var(--haze-color-text-muted);
  font-size: var(--haze-text-sm);

  &:hover {
    color: var(--haze-color-text);
  }
`;

export default function PasswordInputCore({
  value,
  onChange,
  onNativeChange,
  placeholder,
  disabled,
  className,
  ref,
  ...rest
}: PasswordInputCoreProps) {
  const [visible, setVisible] = useState(false);
  const strings = useStrings('passwordInput');

  return (
    <InputCore
      ref={ref}
      value={value}
      onChange={onChange}
      onNativeChange={onNativeChange}
      type={visible ? 'text' : 'password'}
      aria-label={strings.label}
      placeholder={placeholder}
      disabled={disabled}
      className={className}
      {...rest}
      rightSection={
        <button
          data-slot="toggle-visibility"
          data-section-pointer="auto"
          x-class={[toggle]}
          type="button"
          onClick={() => setVisible(!visible)}
          tabIndex={-1}
          aria-label={visible ? strings.hide : strings.show}
        >
          {visible ? (
            <EyeOff size={16} aria-hidden='true' focusable='false' />
          ) : (
            <Eye size={16} aria-hidden='true' focusable='false' />
          )}
        </button>
      }
    />
  );
}

export type { PasswordInputCoreProps };
