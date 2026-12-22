import type { ComponentPropsWithoutRef, KeyboardEvent as ReactKeyboardEvent, ReactNode, Ref } from 'react';

import type { SelectVirtualizedConfig } from './SelectFloating';
import type { SelectClassNames } from './Select';

import { css } from '@linaria/core';
import { useRef } from 'react';

import { fieldSizes } from '../../utils/field-skin';
import { PickerCaret, pickerNativeCaret, pickerNativeSelect } from '../../utils/picker-trigger';
import { useMergedRefs } from '../../utils/refs';
import { useStrings } from '../LocaleProvider';

import SelectFloating from './SelectFloating';
import { extractSelectEntries, extractSelectOptions } from './select-options';

type SelectCoreProps<T extends string | number = string> = {
  value: T | T[];
  onChange: (value: T | T[]) => void;
  onNativeChange?: ComponentPropsWithoutRef<'select'>['onChange'];
  placeholder?: string;
  multiple?: boolean;
  tags?: boolean;
  maxCount?: number;
  searchable?: boolean;
  clearable?: boolean;
  loading?: boolean;
  onSearch?: (query: string) => void;
  maxTagCount?: number;
  size?: 'sm' | 'md' | 'lg';
  virtualized?: boolean | SelectVirtualizedConfig;
  children?: ReactNode;
  className?: string;
  classNames?: SelectClassNames;
  ref?: Ref<HTMLSelectElement | HTMLButtonElement | HTMLInputElement>;
} & Omit<
  ComponentPropsWithoutRef<'select'>,
  'value' | 'onChange' | 'size' | 'multiple'
>;

const nativeWrap = css`
  position: relative;
  display: block;
`;

const nativeClearWrap = css`
  position: relative;
  display: block;
  width: 100%;
`;

const nativeClear = css`
  position: absolute;
  inset-inline-end: var(--haze-space-3);
  top: 50%;
  transform: translateY(-50%);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 1.25rem;
  height: 1.25rem;
  border-radius: var(--haze-radius-full);
  background: var(--haze-color-bg);
  color: var(--haze-color-text-secondary);
  cursor: pointer;
  line-height: 1;
  z-index: var(--haze-z-local-1);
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

export default function SelectCore<T extends string | number = string>({
  value,
  onChange,
  onNativeChange,
  multiple = false,
  tags = false,
  maxCount,
  searchable = false,
  clearable = false,
  loading = false,
  onSearch,
  maxTagCount,
  size = 'md',
  virtualized,
  className,
  classNames,
  placeholder,
  children,
  ref,
  ...rest
}: SelectCoreProps<T>) {
  const strings = useStrings('select');
  const selectRef = useRef<HTMLSelectElement>(null);
  const setNativeSelectRef = useMergedRefs(
    selectRef,
    ref as Ref<HTMLSelectElement> | undefined
  );

  if (multiple || searchable || tags) {
    return (
      <SelectFloating<T>
        ref={ref as Ref<HTMLButtonElement | HTMLInputElement> | undefined}
        value={value}
        onChange={onChange}
        entries={extractSelectEntries<T>(children)}
        multiple={multiple}
        tags={tags}
        maxCount={maxCount}
        searchable={searchable}
        clearable={clearable}
        loading={loading}
        onSearch={onSearch}
        maxTagCount={maxTagCount}
        size={size}
        virtualized={virtualized}
        className={className}
        classNames={classNames}
        placeholder={placeholder}
        {...(rest as Omit<
          ComponentPropsWithoutRef<'button'>,
          'value' | 'onChange' | 'size' | 'type' | 'children'
        >)}
      />
    );
  }

  const selectedValue = (!Array.isArray(value) ? value : '') as T;

  const valueFromDom = (dom: string): T => {
    const raw = extractSelectOptions<T>(children).find(
      (o) => String(o.value) === dom
    )?.value;
    return raw !== undefined ? raw : (dom as T);
  };

  type SelectRest = typeof rest;
  const selectElement = (
    selectRefProp: Ref<HTMLSelectElement> | undefined,
    keyDown: ComponentPropsWithoutRef<'select'>['onKeyDown'],
    rest: SelectRest
  ) => (
    <select
      ref={selectRefProp}
      data-slot='trigger'
      x-class={[pickerNativeSelect, fieldSizes[size], className, classNames?.trigger]}
      value={selectedValue}
      onChange={(e) => {
        onChange(valueFromDom(e.target.value));
        onNativeChange?.(e);
      }}
      onKeyDown={keyDown}
      {...rest}
    >
      {children}
    </select>
  );

  if (clearable) {
    const { onKeyDown: consumerKeyDown, ...restWithoutKeyDown } = rest;

    return (
      <span
        x-class={nativeClearWrap}
        data-clearable={selectedValue !== '' || undefined}
      >
        {selectElement(
          setNativeSelectRef,
          (e: ReactKeyboardEvent<HTMLSelectElement>) => {
            if (e.key === 'Backspace' && selectedValue !== '') {
              e.preventDefault();
              onChange('' as T);
              return;
            }
            consumerKeyDown?.(e);
          },
          restWithoutKeyDown
        )}
        {selectedValue !== '' && (
          <span
            aria-hidden='true'
            data-slot='clear-button'
            title={strings.clear}
            x-class={[nativeClear, classNames?.clearButton]}
            onClick={(e) => {
              e.stopPropagation();
              onChange('' as T);
              selectRef.current?.focus();
            }}
          >
            ×
          </span>
        )}
        <PickerCaret x-class={pickerNativeCaret} />
      </span>
    );
  }

  return (
    <span x-class={nativeWrap}>
      {selectElement(
        ref as Ref<HTMLSelectElement> | undefined,
        undefined,
        rest
      )}
      <PickerCaret x-class={pickerNativeCaret} />
    </span>
  );
}

export type { SelectCoreProps };
