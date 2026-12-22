import type { ComponentPropsWithoutRef, ReactNode, Ref } from 'react';

import { useLayoutEffect, useRef } from 'react';

import InputCore from '../Input/InputCore';
import { useMergedRefs } from '../../utils/refs';

import { applyEdit, formatMask, unmask } from './mask';

type MaskedInputCoreProps = {
  value: string;
  onChange: (value: string) => void;
  onNativeChange?: ComponentPropsWithoutRef<'input'>['onChange'];
  mask: string;
  size?: 'sm' | 'md' | 'lg';
  leftSection?: ReactNode;
  rightSection?: ReactNode;
  className?: string;
  ref?: Ref<HTMLInputElement>;
} & Omit<ComponentPropsWithoutRef<'input'>, 'value' | 'onChange' | 'size'>;

export default function MaskedInputCore({
  value,
  onChange,
  onNativeChange,
  mask,
  size = 'md',
  className,
  leftSection,
  rightSection,
  onKeyDown,
  onKeyUp,
  ref,
  ...rest
}: MaskedInputCoreProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const deleteDirectionRef = useRef<'backward' | 'forward' | null>(null);
  const prevMaskRef = useRef(mask);

  const commit = (next: string, caret: number) => {
    const el = inputRef.current;
    if (!el) return;
    el.value = next;
    el.setSelectionRange(caret, caret);
  };

  const handleChange = (raw: string) => {
    const el = inputRef.current;
    const caret = el?.selectionStart ?? raw.length;
    const direction = deleteDirectionRef.current;
    deleteDirectionRef.current = null;
    const result = applyEdit(value, raw, caret, mask, direction);
    if (result.type === 'edit') {
      onChange(result.value);
      commit(result.value, result.caret);
      return;
    }
    commit(value, result.caret);
  };

  useLayoutEffect(() => {
    const prevMask = prevMaskRef.current;
    prevMaskRef.current = mask;
    const formatted = formatMask(unmask(value, prevMask), mask);
    if (formatted !== value) onChange(formatted);
  });

  const setInputRef = useMergedRefs(inputRef, ref);

  return (
    <InputCore
      ref={setInputRef}
      data-slot='input'
      value={value}
      onChange={handleChange}
      onNativeChange={onNativeChange}
      size={size}
      className={className}
      leftSection={leftSection}
      rightSection={rightSection}
      onKeyDown={(e) => {
        deleteDirectionRef.current =
          e.key === 'Backspace'
            ? 'backward'
            : e.key === 'Delete'
              ? 'forward'
              : null;
        onKeyDown?.(e);
      }}
      onKeyUp={(e) => {
        if (e.key === 'Backspace' || e.key === 'Delete') {
          deleteDirectionRef.current = null;
        }
        onKeyUp?.(e);
      }}
      {...rest}
    />
  );
}

export type { MaskedInputCoreProps };
