import type { ReactNode, Ref } from 'react';
import type { ControlOrValue } from 'react-use-control';

import type { VirtualListHandle } from '../VirtualList';

import type { ComboboxOptionData } from './combobox-options';

import { css } from '@linaria/core';
import { useDeferredValue, useId, useMemo, useRef, useState } from 'react';
import { useControl } from 'react-use-control';


import { FloatingPanel, useFloating } from '../../utils/floating';
import { fieldChrome, fieldSizes, focusWithinRing, nativeFieldChrome } from '../../utils/field-skin';
import { PickerOverflowBadge } from '../../utils/picker-chips';
import {
  dropLastPickerValue,
  labelMatchesQuery,
  pickerCommitKey,
  pickerMaxCountReached,
  pickerRowDisabled,
  pickerShowsCreateRow,
  togglePickerValue,
  visiblePickerValues,
} from '../../utils/picker-selection';
import {
  PICKER_ROW_HEIGHT,
  pickerGroupLabel,
  pickerListbox,
  pickerListboxVirtual,
  pickerOptionAria,
  pickerPanelWidth,
  pickerVirtualRow,
} from '../../utils/picker-trigger';
import { useMergedRefs } from '../../utils/refs';
import { stateOptionRow } from '../../utils/state-option-skin';
import { findMatchRanges } from '../../utils/text-match';
import { useHighlightScroll } from '../../utils/use-highlight-scroll';
import { useListboxNavigation } from '../../utils/use-listbox-navigation';
import { useSearchReport } from '../../utils/use-search-report';
import Chip from '../Chip/Chip';
import { useConfigDefaults } from '../ConfigProvider/useConfigDefaults';
import { useStrings } from '../LocaleProvider';
import { formatString } from '../LocaleProvider/locale';
import Spinner from '../Spinner/Spinner';
import { VirtualList } from '../VirtualList';

import ComboboxGroup from './ComboboxGroup';
import ComboboxOption from './ComboboxOption';
import { extractComboboxOptions } from './combobox-options';

type ComboboxVirtualizedConfig = {
  itemHeight?: number;
  overscan?: number;
};

type ComboboxClassNames = {
  root?: string;
  input?: string;
  item?: string;
  empty?: string;
};

type ComboboxProps<T extends string | number = string> = {
  value?: ControlOrValue<T | T[]>;
  open?: ControlOrValue<boolean>;
  options?: ComboboxOptionData<T>[];
  children?: ReactNode;
  multiple?: boolean;
  maxCount?: number;
  maxTagCount?: number;
  onValuesChange?: (value: T | T[]) => void;
  creatable?: boolean;
  onCreate?: (query: string) => void;
  onSearch?: (query: string) => void;
  loading?: boolean;
  highlightMatches?: boolean;
  empty?: ReactNode;
  maxHeight?: number;
  placeholder?: string;
  virtualThreshold?: number;
  virtualized?: boolean | ComboboxVirtualizedConfig;
  className?: string;
  classNames?: ComboboxClassNames;
  ref?: Ref<HTMLInputElement>;
};

const wrapper = css`
  position: relative;
  display: inline-block;
  width: 100%;
`;

const input = css`
  box-sizing: border-box;
`;

const multiBox = css`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--haze-space-1);
  width: 100%;
  box-sizing: border-box;
  border: 1px solid var(--haze-color-border);
  border-radius: var(--haze-radius-md);
  background: var(--haze-color-bg);
  cursor: text;
  padding: var(--haze-space-1) var(--haze-space-2);
  transition:
    border-color var(--haze-duration-fast),
    box-shadow var(--haze-duration-fast);

`;

const multiInput = css`
  flex: 1;
  min-width: 4rem;
  border: none;
  outline: none;
  background: transparent;
  padding: var(--haze-space-1) 0;
  color: var(--haze-color-text);
  font-family: var(--haze-font-sans);
  font-size: var(--haze-text-sm);
  line-height: var(--haze-leading-normal);

  &::placeholder {
    color: var(--haze-color-text-muted);
  }
`;

const matchMark = css`
  background: var(--haze-color-primary-subtle);
  color: var(--haze-color-primary);
  border-radius: var(--haze-radius-sm);
  padding: 0;
`;

const stateRow = css`
  gap: var(--haze-space-2);
  padding: var(--haze-space-2) var(--haze-space-3);
`;

const VIRTUAL_LIST_HEIGHT = 200;

const OPTION_ROW_HEIGHT = PICKER_ROW_HEIGHT;

function highlightLabel(label: string, query: string): ReactNode {
  const [range] = findMatchRanges(label, query);
  if (!range) return label;
  const [start, end] = range;
  return (
    <>
      {label.slice(0, start)}
      <mark data-slot='match' x-class={[matchMark]}>{label.slice(start, end)}</mark>
      {label.slice(end)}
    </>
  );
}

type IndexedOption<T extends string | number = string> = {
  option: ComboboxOptionData<T>;
  index: number;
};

type OptionSection<T extends string | number = string> = {
  key: string;
  label: string | undefined;
  rows: IndexedOption<T>[];
};

export default function Combobox<T extends string | number = string>({
  value: valueControl,
  open: openControl,
  options,
  children,
  multiple = false,
  maxCount,
  maxTagCount,
  onValuesChange,
  creatable = false,
  onCreate,
  onSearch,
  loading = false,
  empty,
  highlightMatches = false,
  maxHeight,
  placeholder,
  virtualThreshold = 100,
  virtualized: virtualizedProp,
  className,
  classNames,
  ref,
}: ComboboxProps<T>) {
  const comboboxConfig = useConfigDefaults('Combobox');
  const resolvedClassNames = comboboxConfig.classNames
    ? { ...comboboxConfig.classNames, ...classNames }
    : classNames;
  const strings = useStrings('combobox');
  const selectStrings = useStrings('select');
  const [value, setValue] = useControl(valueControl, multiple ? ([] as T[]) : ('' as T));
  const [created, setCreated] = useState<string[]>([]);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useControl(openControl, false);
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const setInputRef = useMergedRefs(inputRef, ref);
  const boxRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<VirtualListHandle>(null);
  const activeRowRef = useRef<HTMLDivElement>(null);

  const floating = useFloating({
    open,
    setOpen,
    triggerRef: multiple ? boxRef : inputRef,
    panelRef,
    animated: true,
  });

  const selected = Array.isArray(value) ? value : [];

  const maxCountReached = pickerMaxCountReached(
    multiple,
    maxCount,
    selected.length
  );

  const dataOptions = useMemo(
    () => [...(options ?? []), ...extractComboboxOptions<T>(children)],
    [options, children]
  );

  const effectiveOptions = useMemo(() => {
    if (created.length === 0) return dataOptions;
    const existing = new Set<unknown>(dataOptions.map((o) => o.value));
    const additions = created
      .filter((v) => !existing.has(v))
      .map((v): ComboboxOptionData<T> => ({ value: v as T, label: v }));
    return additions.length > 0 ? [...dataOptions, ...additions] : dataOptions;
  }, [dataOptions, created]);

  const trimmedQuery = query.trim();
  const deferredQuery = useDeferredValue(query);
  const filtered = useMemo(() => {
    if (onSearch || deferredQuery.trim() === '') return effectiveOptions;
    return effectiveOptions.filter((o) => labelMatchesQuery(o.label, deferredQuery));
  }, [onSearch, effectiveOptions, deferredQuery]);

  const showCreateItem = pickerShowsCreateRow({
    creatable,
    loading,
    trimmedQuery,
    matchCount: filtered.length,
    maxCountReached,
  });
  const createText = formatString(strings.create, { query: trimmedQuery });
  const listItems: ComboboxOptionData<T>[] = showCreateItem
    ?
      [{ value: trimmedQuery as T, label: trimmedQuery }, ...filtered]
    : filtered;

  const { activeIndex: highlightIndex, handleNavigationKey } =
    useListboxNavigation(listItems.length, () => setOpen(true), {
      query,
      reset: 'none',
    });

  const virtualConfig =
    typeof virtualizedProp === 'object' ? virtualizedProp : undefined;
  const forced =
    virtualizedProp === undefined ? undefined : !!virtualizedProp;
  const virtualized =
    forced ?? (virtualThreshold > 0 && listItems.length > virtualThreshold);
  const rowHeight = virtualConfig?.itemHeight ?? OPTION_ROW_HEIGHT;
  const overscan = virtualConfig?.overscan;

  const { optionId, activeDescendant } = pickerOptionAria(
    id,
    open,
    listItems,
    highlightIndex
  );

  const sections: OptionSection<T>[] = [];
  for (let i = 0; i < listItems.length; i++) {
    const option = listItems[i];
    if (option === undefined) continue;
    const prev = sections[sections.length - 1];
    if (option.group !== undefined && prev?.label === option.group) {
      prev.rows.push({ option, index: i });
      continue;
    }
    sections.push(
      option.group === undefined
        ? { key: `row-${option.value}`, label: undefined, rows: [{ option, index: i }] }
        : {
            key: `group-${option.group}`,
            label: option.group,
            rows: [{ option, index: i }],
          }
    );
  }
  const hasGroups = sections.some((s) => s.label !== undefined);

  useHighlightScroll({
    shown: floating.shown,
    highlightIndex,
    virtualized,
    listRef,
    rowRef: activeRowRef,
  });

  useSearchReport(onSearch, query);

  const isSelected = (val: T) =>
    multiple ? selected.includes(val) : value === val;

  const labelFor = (optionValue: T): string =>
    effectiveOptions.find((o) => o.value === optionValue)?.label ??
    String(optionValue);

  const selectOption = (val: T, labelOverride?: string) => {
    const label =
      labelOverride ??
      effectiveOptions.find((o) => o.value === val)?.label ??
      String(val);
    if (multiple) {
      const next = togglePickerValue(selected, val, maxCountReached);
      if (next === selected) return;
      setValue(next);
      onValuesChange?.(next);
      setQuery('');
    } else {
      setValue(val);
      onValuesChange?.(val);
      setQuery(label);
      setOpen(false);
    }
    inputRef.current?.focus();
  };

  const commitCreate = () => {
    onCreate?.(trimmedQuery);
    setCreated((prev) =>
      prev.includes(trimmedQuery) ? prev : [...prev, trimmedQuery]
    );
    selectOption(trimmedQuery as T, trimmedQuery);
  };

  const handleSelect = (val: T) => {
    if (showCreateItem && val === (trimmedQuery as T)) {
      commitCreate();
      return;
    }
    if (effectiveOptions.find((o) => o.value === val)?.disabled) return;
    selectOption(val);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (handleNavigationKey(e)) return;
    if (
      pickerCommitKey(e, {
        items: listItems,
        activeIndex: highlightIndex,
        onCommit: handleSelect,
        onClose: () => setOpen(false),
      })
    )
      return;
    if (
      e.key === 'Backspace' &&
      multiple &&
      query === '' &&
      selected.length > 0
    ) {
      e.preventDefault();
      const next = dropLastPickerValue(selected);
      setValue(next);
      onValuesChange?.(next);
    }
  };

  const renderRow = (o: ComboboxOptionData<T>, i: number, virtual: boolean) => (
    <ComboboxOption
      key={o.value}
      ref={!virtual && i === highlightIndex ? activeRowRef : undefined}
      value={o.value}
      disabled={
        pickerRowDisabled(o.disabled, maxCountReached, isSelected(o.value))
      }
      id={optionId(i)}
      setSize={listItems.length}
      posInSet={i + 1}
      highlighted={i === highlightIndex}
      selected={isSelected(o.value)}
      onSelect={handleSelect}
      x-class={[virtual && pickerVirtualRow, resolvedClassNames?.item]}
    >
      {showCreateItem && i === 0
        ? createText
        : highlightMatches
          ? highlightLabel(o.label, query)
          : o.label}
    </ComboboxOption>
  );

  const triggerInput = (
    <input
      ref={setInputRef}
      data-slot='input'
      role="combobox"
      style={multiple ? undefined : floating.triggerStyle}
      aria-expanded={open}
      aria-controls={id}
      aria-autocomplete="list"
      aria-activedescendant={activeDescendant}
      aria-busy={loading || undefined}
      x-class={
        multiple
          ? [multiInput, resolvedClassNames?.input]
          : [
              fieldChrome,
              nativeFieldChrome,
              fieldSizes.md,
              input,
              resolvedClassNames?.input,
            ]
      }
      value={query}
      placeholder={placeholder}
      onChange={(e) => {
        setQuery(e.target.value);
        setOpen(true);
      }}
      onPointerDown={multiple ? undefined : floating.onTriggerPointerDown}
      onClick={multiple ? undefined : floating.onTriggerClick}
      onKeyDown={handleKeyDown}
    />
  );

  return (
    <div data-slot='combobox' x-class={[wrapper, className, resolvedClassNames?.root]}>
      {multiple ? (
        <div
          ref={boxRef}
          data-slot='trigger'
          style={floating.triggerStyle}
          x-class={[multiBox, focusWithinRing]}
          onPointerDown={floating.onTriggerPointerDown}
          onClick={() => {
            floating.onTriggerClick();
            inputRef.current?.focus();
          }}
        >
          {visiblePickerValues(selected, maxTagCount).map((v) => (
            <span
              key={v}
              data-slot='item'
              onClick={(e) => e.stopPropagation()}
            >
              <Chip color="primary" onClose={() => {
                const next = selected.filter((x) => x !== v);
                setValue(next);
                onValuesChange?.(next);
              }}>
                {labelFor(v)}
              </Chip>
            </span>
          ))}
          <PickerOverflowBadge
            values={selected}
            maxTagCount={maxTagCount}
            titleOf={labelFor}
            moreTags={selectStrings.moreTags}
          />
          {triggerInput}
        </div>
      ) : (
        triggerInput
      )}
      <FloatingPanel
        ref={panelRef}
        behavior={floating}
        placement="bottom-span"
        id={id}
        role="listbox"
        aria-multiselectable={multiple ? 'true' : undefined}
        visualClass={
          virtualized
            ? `${pickerPanelWidth} ${pickerListboxVirtual}`
            : `${pickerPanelWidth} ${pickerListbox}`
        }
        style={
          maxHeight !== undefined && !virtualized
            ? { maxHeight: `${maxHeight}px` }
            : undefined
        }
      >
        {loading ? (
          <div
            role="option"
            data-slot='loading'
            aria-selected={false}
            aria-disabled="true"
            x-class={[stateOptionRow, stateRow]}
          >
            <Spinner size="sm" />
          </div>
        ) : listItems.length === 0 ? (
          <div
            role="option"
            data-slot='empty'
            aria-selected={false}
            aria-disabled="true"
            x-class={[stateOptionRow, stateRow, resolvedClassNames?.empty]}
          >
            {empty ?? strings.noResults}
          </div>
        ) : virtualized ? (
          <VirtualList
            ref={listRef}
            data-virtualized
            items={listItems}
            height={Math.min(
              maxHeight ?? VIRTUAL_LIST_HEIGHT,
              listItems.length * rowHeight
            )}
            itemHeight={rowHeight}
            overscan={overscan}
            groups={
              hasGroups
                ? sections
                    .filter((s) => s.label !== undefined)
                    .map((s) => ({
                      startIndex: s.rows[0]?.index ?? 0,
                      key: s.key,
                      render: () => (
                        <div data-slot='group-label' x-class={[pickerGroupLabel]}>{s.label}</div>
                      ),
                    }))
                : undefined
            }
            renderItem={(o, i) => renderRow(o, i, true)}
          />
        ) : (
          sections.flatMap((section) =>
            section.label === undefined
              ? section.rows.map(({ option, index }) =>
                  renderRow(option, index, false)
                )
              : [
                  <ComboboxGroup key={section.key} label={section.label}>
                    {section.rows.map(({ option, index }) =>
                      renderRow(option, index, false)
                    )}
                  </ComboboxGroup>,
                ]
          )
        )}
      </FloatingPanel>
    </div>
  );
}

export type { ComboboxClassNames, ComboboxProps, ComboboxVirtualizedConfig, ComboboxOptionData };
