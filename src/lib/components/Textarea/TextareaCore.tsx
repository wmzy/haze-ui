import type { ComponentPropsWithoutRef, Ref } from 'react';

import { fieldChrome, fieldResizeHandle, fieldSizes, nativeFieldChrome } from '../../utils/field-skin';

type TextareaCoreProps = {
  value: string;
  onChange: (value: string) => void;
  onNativeChange?: ComponentPropsWithoutRef<'textarea'>['onChange'];
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  ref?: Ref<HTMLTextAreaElement>;
} & Omit<ComponentPropsWithoutRef<'textarea'>, 'value' | 'onChange' | 'size'>;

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
      x-class={[fieldChrome, nativeFieldChrome, fieldResizeHandle, fieldSizes[size], className]}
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
