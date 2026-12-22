import type { ComponentPropsWithoutRef, ReactNode, Ref } from 'react';
import type { ControlOrValue } from 'react-use-control';

import type { SelectVirtualizedConfig } from './SelectFloating';

import { useControl } from 'react-use-control';

import { mergeClassNames, useConfigDefaults } from '../ConfigProvider/useConfigDefaults';

import { NativeHiddenFields } from '../../utils/native-form';

import Option from './Option';
import OptionGroup from './OptionGroup';
import SelectCore from './SelectCore';

type SelectOption<T extends string | number = string> =
  | {
      value: T;
      label: ReactNode;
      disabled?: boolean;
    }
  | {
      label: string;
      options: { value: T; label: ReactNode; disabled?: boolean }[];
    };

type SelectClassNames = {
  trigger?: string;
  content?: string;
  option?: string;
  clearButton?: string;
  item?: string;
  searchInput?: string;
};

type SelectProps<T extends string | number = string> = {
  value?: ControlOrValue<T | T[]>;
  multiple?: boolean;
  tags?: boolean;
  maxCount?: number;
  searchable?: boolean;
  clearable?: boolean;
  loading?: boolean;
  onSearch?: (query: string) => void;
  maxTagCount?: number;
  virtualized?: boolean | SelectVirtualizedConfig;
  onValuesChange?: (value: T | T[]) => void;
  options?: SelectOption<T>[];
  placeholder?: string;
  size?: 'sm' | 'md' | 'lg';
  classNames?: SelectClassNames;
  ref?: Ref<HTMLSelectElement | HTMLButtonElement | HTMLInputElement>;
  name?: string;
  children?: ReactNode;
} & Omit<ComponentPropsWithoutRef<'select'>, 'value' | 'size' | 'multiple' | 'name'>;

function renderSelectOptions<T extends string | number = string>(
  options: SelectOption<T>[]
): ReactNode {
  return options.map((entry, index) => {
    if ('options' in entry) {
      return (
        <OptionGroup key={`group-${entry.label}-${index}`} label={entry.label}>
          {entry.options.map((option) => (
            <Option
              key={option.value}
              value={option.value}
              disabled={option.disabled}
            >
              {option.label}
            </Option>
          ))}
        </OptionGroup>
      );
    }
    return (
      <Option key={entry.value} value={entry.value} disabled={entry.disabled}>
        {entry.label}
      </Option>
    );
  });
}

export default function Select<T extends string | number = string>({
  value: valueControl,
  multiple = false,
  tags = false,
  maxCount,
  searchable = false,
  clearable = false,
  loading = false,
  onSearch,
  maxTagCount,
  virtualized,
  size,
  className,
  classNames,
  options,
  children,
  onChange,
  onValuesChange,
  placeholder,
  name,
  ref,
  ...rest
}: SelectProps<T>) {
  const [value, setValue] = useControl(
    valueControl,
    multiple || tags ? ([] as T[]) : ('' as T)
  );
  const config = useConfigDefaults('Select');
  const resolvedClassNames = mergeClassNames(config, classNames);

  const handleValueChange = (next: T | T[]) => {
    setValue(next);
    onValuesChange?.(next);
  };

  const formEntries: T[] = Array.isArray(value)
    ? value
    : value !== ''
      ? [value]
      : [];

  return (
    <>
      <SelectCore
        ref={ref}
        value={value}
        onChange={handleValueChange}
        onNativeChange={multiple || searchable || tags ? undefined : onChange}
        multiple={multiple}
        tags={tags}
        maxCount={maxCount}
        searchable={searchable}
        clearable={clearable}
        loading={loading}
        onSearch={onSearch}
        maxTagCount={maxTagCount}
        virtualized={virtualized}
        size={size}
        className={className}
        classNames={resolvedClassNames}
        placeholder={placeholder}
        {...rest}
      >
        {options !== undefined ? renderSelectOptions(options) : null}
        {children}
      </SelectCore>
      <NativeHiddenFields name={name} values={formEntries} />
    </>
  );
}

export type { SelectClassNames, SelectProps, SelectOption };
