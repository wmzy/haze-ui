import type { ComponentPropsWithoutRef, Ref } from 'react';

import { css } from '@linaria/core';

import { fieldChrome, fieldResizeHandle, fieldSizes, nativeFieldChrome } from '../../utils/field-skin';

type TextareaCoreProps = {
  value: string;
  onChange: (value: string) => void;
  onNativeChange?: ComponentPropsWithoutRef<'textarea'>['onChange'];
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  ref?: Ref<HTMLTextAreaElement>;
} & Omit<ComponentPropsWithoutRef<'textarea'>, 'value' | 'onChange' | 'size'>;

const nativeFieldSizing = css`
  @supports (field-sizing: content) {
    &:not([rows]) {
      field-sizing: content;
    }
  }
`;

export default function TextareaCore({
  value,
  onChange,
  onNativeChange,
  size = 'md',
  className,
  ref,
  ...rest
}: TextareaCoreProps) {
  return (
    <textarea
      ref={ref}
      data-slot='textarea'
      x-class={[
        fieldChrome,
        nativeFieldChrome,
        fieldResizeHandle,
        fieldSizes[size],
        nativeFieldSizing,
        className,
      ]}
      value={value}
      onChange={(e) => {
        onChange(e.target.value);
        onNativeChange?.(e);
      }}
      {...rest}
    />
  );
}

export type { TextareaCoreProps };
