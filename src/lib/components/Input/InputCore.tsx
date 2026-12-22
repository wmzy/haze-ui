import type {ComponentPropsWithoutRef, ReactNode, Ref} from 'react';

import { css } from '@linaria/core';

import { fieldChrome, fieldSizes, nativeFieldChrome } from '../../utils/field-skin';

type InputCoreProps = {
  value: string;
  onChange: (value: string) => void;
  onNativeChange?: ComponentPropsWithoutRef<'input'>['onChange'];
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  leftSection?: ReactNode;
  rightSection?: ReactNode;
  ref?: Ref<HTMLInputElement>;
} & Omit<ComponentPropsWithoutRef<'input'>, 'value' | 'onChange' | 'size'>;


const wrapper = css`
  position: relative;
  display: block;
  width: 100%;
`;

const section = css`
  position: absolute;
  top: 0;
  bottom: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: var(--haze-space-8);
  pointer-events: none;

  & > *[data-section-pointer='auto'] {
    pointer-events: auto;
  }
`;

const sectionStart = css`
  inset-inline-start: var(--haze-space-1);
`;

const sectionEnd = css`
  inset-inline-end: var(--haze-space-1);
`;

const padStart = css`
  padding-inline-start: var(--haze-space-10);
`;

const padEnd = css`
  padding-inline-end: var(--haze-space-10);
`;

export default function InputCore({
  value,
  onChange,
  onNativeChange,
  size = 'md',
  className,
  leftSection,
  rightSection,
  ref,
  ...rest
}: InputCoreProps) {
  const input = (
    <input
      ref={ref}
      data-slot='input'
      x-class={[
        fieldChrome,
        nativeFieldChrome,
        fieldSizes[size],
        leftSection !== undefined && padStart,
        rightSection !== undefined && padEnd,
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

  if (leftSection === undefined && rightSection === undefined) {
    return input;
  }

  return (
    <span data-slot='field' x-class={[wrapper]}>
      {leftSection !== undefined && (
        <span data-slot='left-section' x-class={[section, sectionStart]}>
          {leftSection}
        </span>
      )}
      {input}
      {rightSection !== undefined && (
        <span data-slot='right-section' x-class={[section, sectionEnd]}>
          {rightSection}
        </span>
      )}
    </span>
  );
}

export type {InputCoreProps};
