 
import type { ReactNode } from 'react';

import { css } from '@linaria/core';

import Chip from '../components/Chip/Chip';
import { formatString } from '../components/LocaleProvider/locale';

import { pickerOverflowBadge } from './picker-trigger';
import { visiblePickerValues } from './picker-selection';


const pickerChipItem = css`
  display: inline-flex;
  align-items: center;
`;

const pickerChipRemove = css`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 1.25rem;
  height: 1.25rem;
  border: none;
  border-radius: var(--haze-radius-full);
  background: transparent;
  color: var(--haze-color-text-secondary);
  cursor: pointer;
  line-height: 1;
  padding: 0;
  margin-inline-start: var(--haze-space-1);
  opacity: 0.6;
  transition: opacity var(--haze-duration-fast);

  &:hover {
    opacity: 1;
  }
`;

const pickerClearBtn = css`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 1.25rem;
  height: 1.25rem;
  border: none;
  border-radius: var(--haze-radius-full);
  background: var(--haze-color-bg);
  color: var(--haze-color-text-secondary);
  cursor: pointer;
  line-height: 1;
  padding: 0;
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition: opacity var(--haze-duration-fast);

  [data-clearable]:hover &,
  [data-clearable]:focus-within & {
    opacity: 1;
    visibility: visible;
    pointer-events: auto;
  }

  &:hover {
    color: var(--haze-color-text);
  }
`;

type PickerOverflowBadgeProps<T extends string | number = string> = {
  values: readonly T[];
  maxTagCount: number | undefined;
  titleOf: (value: T) => string;
  moreTags: string;
};

export function PickerOverflowBadge<T extends string | number = string>({
  values,
  maxTagCount,
  titleOf,
  moreTags,
}: PickerOverflowBadgeProps<T>) {
  const overflow =
    maxTagCount === undefined ? [] : values.slice(Math.max(maxTagCount, 0));
  if (overflow.length === 0) return null;
  return (
    <span
      data-slot='overflow-badge'
      x-class={pickerOverflowBadge}
      title={overflow.map(titleOf).join(', ')}
    >
      {formatString(moreTags, { count: overflow.length })}
    </span>
  );
}

type PickerChipsProps<T extends string | number = string> = {
  values: readonly T[];
  labelOf: (value: T) => ReactNode;
  titleOf: (value: T) => string;
  maxTagCount: number | undefined;
  onRemove: (value: T) => void;
  moreTags: string;
  itemClassName?: string;
};

export function PickerChips<T extends string | number = string>({
  values,
  labelOf,
  titleOf,
  maxTagCount,
  onRemove,
  moreTags,
  itemClassName,
}: PickerChipsProps<T>) {
  const visible = visiblePickerValues(values, maxTagCount);
  return (
    <>
      {visible.map((v) => (
        <span data-slot='item' x-class={[pickerChipItem, itemClassName]} key={v}>
          <Chip color='primary'>{labelOf(v)}</Chip>
          <span
            aria-hidden='true'
            data-slot='item-remove'
            x-class={pickerChipRemove}
            onClick={(e) => {
              e.stopPropagation();
              onRemove(v);
            }}
          >
            ×
          </span>
        </span>
      ))}
      <PickerOverflowBadge
        values={values}
        maxTagCount={maxTagCount}
        titleOf={titleOf}
        moreTags={moreTags}
      />
    </>
  );
}

type PickerClearButtonProps = {
  title: string;
  onClear: () => void;
  className?: string;
};

export function PickerClearButton({
  title,
  onClear,
  className,
}: PickerClearButtonProps) {
  return (
    <span
      aria-hidden='true'
      data-slot='clear-button'
      title={title}
      x-class={[pickerClearBtn, className]}
      onClick={(e) => {
        e.stopPropagation();
        onClear();
      }}
    >
      ×
    </span>
  );
}

export type { PickerChipsProps, PickerClearButtonProps, PickerOverflowBadgeProps };
