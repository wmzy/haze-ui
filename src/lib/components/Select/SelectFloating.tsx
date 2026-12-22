import type { ComponentPropsWithoutRef, KeyboardEvent as ReactKeyboardEvent, ReactNode, Ref } from 'react';
import type { VirtualListHandle } from '../VirtualList';
import type { SelectClassNames } from './Select';

import type { SelectEntryData, SelectOptionData } from './select-options';

import { css } from '@linaria/core';
import { useId, useRef } from 'react';
import { useControl } from 'react-use-control';

import { FloatingPanel, useFloating } from '../../utils/floating';
import { checkMarkGlyph } from '../../utils/check-glyph';
import { fieldSizes } from '../../utils/field-skin';
import { focusRingForcedColors } from '../../utils/focus-ring-delta';
import { PickerChips, PickerClearButton } from '../../utils/picker-chips';
import {
  dropLastPickerValue,
  pickerCommitKey,
  pickerMaxCountReached,
  pickerRowDisabled,
  pickerShowsCreateRow,
  togglePickerValue,
} from '../../utils/picker-selection';
import {
  PickerCaret,
  PickerPanelEmpty,
  PickerPanelLoading,
  PickerTrigger,
  pickerGroupLabel,
  pickerListbox,
  pickerListboxVirtual,
  pickerOptionActive,
  pickerOptionAria,
  pickerOptionRow,
  pickerOptionSelected,
  pickerPanelWidth,
  pickerSearchInput,
  pickerTrigger,
  pickerVirtualRow,
} from '../../utils/picker-trigger';
import { useCallbackRef, useMergedRefs } from '../../utils/refs';
import { truncate } from '../../utils/truncate';
import { useFocusWhenShown } from '../../utils/use-focus-when-shown';
import { useHighlightScroll } from '../../utils/use-highlight-scroll';
import { useListboxNavigation } from '../../utils/use-listbox-navigation';
import { usePanelQuery } from '../../utils/use-panel-query';
import { useSearchReport } from '../../utils/use-search-report';
import { useStrings } from '../LocaleProvider';
import { formatString } from '../LocaleProvider/locale';
import { VirtualList } from '../VirtualList';
import Spinner from '../Spinner/Spinner';

import { filterSelectEntries, flattenSelectEntries, selectOptionText } from './select-options';

type SelectVirtualizedConfig = {
  itemHeight?: number;
  overscan?: number;
};

type SelectFloatingProps<T extends string | number = string> = {
  value: T | T[];
  onChange: (value: T | T[]) => void;
  entries: SelectEntryData<T>[];
  multiple: boolean;
  tags?: boolean;
  placeholder?: string;
  size?: 'sm' | 'md' | 'lg';
  classNames?: SelectClassNames;
  searchable?: boolean;
  clearable?: boolean;
  loading?: boolean;
  onSearch?: (query: string) => void;
  maxTagCount?: number;
  maxCount?: number;
  virtualized?: boolean | SelectVirtualizedConfig;
  className?: string;
  ref?: Ref<HTMLButtonElement | HTMLInputElement>;
} & Omit<
  ComponentPropsWithoutRef<'button'>,
  'value' | 'onChange' | 'size' | 'type' | 'children'
>;

const wrapper = css`
  position: relative;
  display: inline-block;
  width: 100%;
`;

const trigger = css`
  flex-wrap: wrap;
  gap: var(--haze-space-1);
  appearance: none;

  &:hover {
    border-color: var(--haze-color-border-hover);
  }

  &:focus,
  &:focus-within {
    outline: none;
    border-color: var(--haze-color-primary);
    box-shadow: 0 0 0 3px var(--haze-color-focus-ring);
${focusRingForcedColors}
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  &[aria-disabled='true'] {
    opacity: 0.5;
    pointer-events: none;
  }
`;

const placeholderText = css`
  color: var(--haze-color-text-muted);
`;

const triggerLabel = css`
  min-width: 0;
`;

const inlineInput = css`
  flex: 1 1 auto;
  min-width: 4ch;
  border: none;
  padding: 0;
  margin: 0;
  background: transparent;
  color: var(--haze-color-text);
  font-family: var(--haze-font-sans);
  font-size: inherit;
  line-height: var(--haze-leading-normal);
  cursor: text;

  &::placeholder {
    color: var(--haze-color-text-muted);
  }

  &:focus {
    outline: none;
  }
`;

const caret = css`
  align-items: center;
  justify-content: center;
  margin-inline-start: auto;
  pointer-events: none;
`;

const panelSearch = css`
  border: 1px solid var(--haze-color-border);
  border-radius: var(--haze-radius-md);
  background: var(--haze-color-bg);
  box-shadow: var(--haze-shadow-lg);
  padding: var(--haze-space-2);
`;

const listboxInner = css`
  max-height: 200px;
  overflow-y: auto;
`;

const groupLabelRow = css`
  padding: var(--haze-space-1) var(--haze-space-3);
`;

const LISTBOX_MAX_HEIGHT = 200;

const OPTION_ROW_HEIGHT = 29;

const checkboxVisual = css`
  display: inline-block;
  flex-shrink: 0;
  width: 1.125rem;
  height: 1.125rem;
  box-sizing: border-box;
  border: 1px solid var(--haze-color-border);
  border-radius: var(--haze-radius-sm);
  background: var(--haze-color-bg);
  position: relative;
  transition:
    background var(--haze-duration-fast),
    border-color var(--haze-duration-fast);

  [role='option']:hover & {
    border-color: var(--haze-color-border-hover);
  }

  &::after {
    content: '';
    position: absolute;
    display: none;
    top: 2px;
    left: 5px;
  }
`;

const checkboxChecked = css`
  background: var(--haze-color-primary);
  border-color: var(--haze-color-primary);

  &::after {
    display: block;
  }
`;

export default function SelectFloating<T extends string | number = string>({
  value,
  onChange,
  entries,
  multiple,
  tags = false,
  maxCount,
  placeholder,
  searchable = false,
  clearable = false,
  loading = false,
  onSearch,
  maxTagCount,
  size = 'md',
  virtualized,
  className,
  classNames,
  ref,
  ...rest
}: SelectFloatingProps<T>) {
  const strings = useStrings('select');
  const comboboxStrings = useStrings('combobox');
  const isMulti = multiple || tags;
  const showPanelSearch = searchable && !tags;
  const selected: T[] = isMulti && Array.isArray(value) ? value : [];
  const selectedValue: T = !isMulti && !Array.isArray(value) ? value : ('' as T);
  const maxCountReached = pickerMaxCountReached(
    isMulti,
    maxCount,
    selected.length
  );
  const [open, setOpen] = useControl(undefined, false);
  const [query, setQuery] = usePanelQuery(open);
  const id = useId();
  const triggerRef = useRef<HTMLElement>(null);
  const setTriggerRef = useMergedRefs(triggerRef, ref);
  const setTagsBoxRef = useCallbackRef(triggerRef);
  const panelRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const setTagsInputRef = useMergedRefs(
    searchRef,
    ref as Ref<HTMLInputElement> | undefined
  );
  const activeOptionRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<VirtualListHandle>(null);

  const virtual = virtualized !== undefined && virtualized !== false;
  const virtualConfig = typeof virtualized === 'object' ? virtualized : undefined;
  const rowHeight = virtualConfig?.itemHeight ?? OPTION_ROW_HEIGHT;
  const overscan = virtualConfig?.overscan;

  const floating = useFloating({
    open,
    setOpen,
    triggerRef,
    panelRef,
    animated: true,
  });

  const allOptions = flattenSelectEntries(entries);
  const visibleEntries = loading
    ? []
    : onSearch
      ? entries
      : filterSelectEntries(entries, query);
  const visibleOptions = flattenSelectEntries(visibleEntries);

  const trimmedQuery = query.trim();
  const createValue = trimmedQuery as T;
  const showCreateItem =
    pickerShowsCreateRow({
      creatable: tags,
      loading,
      trimmedQuery,
      matchCount: visibleOptions.length,
      maxCountReached,
    }) &&
    !selected.includes(createValue) &&
    !allOptions.some((o) => String(o.value) === trimmedQuery);
  const createOption: SelectOptionData<T> | undefined = showCreateItem
    ? {
        value: createValue,
        label: formatString(comboboxStrings.create, { query: trimmedQuery }),
      }
    : undefined;
  const panelEntries: SelectEntryData<T>[] =
    showCreateItem && createOption
      ? [{ kind: 'option', option: createOption }, ...visibleEntries]
      : visibleEntries;
  const navigableOptions = flattenSelectEntries(panelEntries);

  const { activeIndex, handleNavigationKey } = useListboxNavigation(
    navigableOptions.length,
    () => setOpen(true),
    { query, reset: 'first-match' }
  );

  const entryOffsets = panelEntries.reduce<{ offsets: number[]; flat: number }>(
    (acc, entry) => ({
      offsets: [...acc.offsets, acc.flat],
      flat: acc.flat + (entry.kind === 'group' ? entry.options.length : 1),
    }),
    { offsets: [], flat: 0 }
  ).offsets;

  const { optionId, activeDescendant } = pickerOptionAria(
    id,
    open,
    navigableOptions,
    activeIndex
  );

  const listboxId = `${id}-listbox`;

  useHighlightScroll({
    shown: floating.shown,
    highlightIndex: activeIndex,
    virtualized: virtual,
    listRef,
    rowRef: activeOptionRef,
  });

  useFocusWhenShown(
    showPanelSearch && open && floating.shown,
    () => searchRef.current
  );

  useSearchReport(onSearch, query);

  const toggleOption = (optionValue: T) => {
    const next = togglePickerValue(selected, optionValue, maxCountReached);
    if (next !== selected) onChange(next);
  };

  const removeValue = (optionValue: T) => {
    onChange(selected.filter((v) => v !== optionValue));
  };

  const labelFor = (optionValue: T): ReactNode =>
    allOptions.find((o) => o.value === optionValue)?.label ?? optionValue;

  const clearValue = () => {
    onChange(isMulti ? [] : ('' as T));
  };

  const commitCreate = () => {
    if (!selected.includes(createValue)) {
      onChange([...selected, createValue]);
    }
    setQuery('');
  };

  const returnFocus = () => {
    if (tags) searchRef.current?.focus();
    else triggerRef.current?.focus();
  };

  const choose = (optionValue: T) => {
    if (showCreateItem && optionValue === createValue) {
      commitCreate();
      return;
    }
    if (allOptions.find((o) => o.value === optionValue)?.disabled) return;
    if (isMulti) {
      toggleOption(optionValue);
      if (tags) setQuery('');
      return;
    }
    onChange(optionValue);
    setOpen(false);
    returnFocus();
  };

  const closePanel = () => setOpen(false);

  const handleKeyDown = (e: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (handleNavigationKey(e)) return;
    if (
      pickerCommitKey(e, {
        items: navigableOptions,
        activeIndex,
        onCommit: choose,
        onClose: closePanel,
        button: true,
        open,
      })
    )
      return;
    if (e.key === 'Backspace') {
      if (isMulti && selected.length > 0) {
        e.preventDefault();
        onChange(dropLastPickerValue(selected));
      } else if (!isMulti && clearable && selectedValue !== '') {
        e.preventDefault();
        clearValue();
      }
    }
  };

  const handleTagsKeyDown = (e: ReactKeyboardEvent<HTMLInputElement>) => {
    if (handleNavigationKey(e)) return;
    if (
      pickerCommitKey(e, {
        items: navigableOptions,
        activeIndex,
        onCommit: choose,
        onClose: closePanel,
        suppressDefaults: true,
      })
    )
      return;
    if (e.key === 'Backspace' && query === '' && selected.length > 0) {
      e.preventDefault();
      onChange(dropLastPickerValue(selected));
    }
  };

  const handleSearchKeyDown = (e: ReactKeyboardEvent<HTMLInputElement>) => {
    if (handleNavigationKey(e)) return;
    pickerCommitKey(e, {
      items: navigableOptions,
      activeIndex,
      onCommit: choose,
      onClose: closePanel,
      suppressDefaults: true,
      refocus: returnFocus,
    });
  };

  const renderOption = (option: SelectOptionData<T>, i: number) => {
    const isSelected = isMulti
      ? selected.includes(option.value)
      : option.value === selectedValue;
    const isCreateRow = showCreateItem && i === 0;
    const rowDisabled = pickerRowDisabled(
      option.disabled,
      maxCountReached,
      isSelected,
      isCreateRow
    );
    return (
      <div
        key={option.value}
        data-slot='option'
        ref={i === activeIndex ? activeOptionRef : undefined}
        role='option'
        id={optionId(i)}
        aria-selected={isSelected}
        aria-disabled={rowDisabled || undefined}
        data-disabled={rowDisabled || undefined}
        aria-setsize={navigableOptions.length}
        aria-posinset={i + 1}
        x-class={[
          pickerOptionRow,
          i === activeIndex && pickerOptionActive,
          !isMulti && isSelected && pickerOptionSelected,
          virtual && pickerVirtualRow,
          classNames?.option,
        ]}
        onClick={() => {
          if (!rowDisabled) choose(option.value);
        }}
      >
        {isMulti && !isCreateRow && (
          <span
            aria-hidden='true'
            data-slot='indicator'
            x-class={[checkboxVisual, checkMarkGlyph, isSelected && checkboxChecked]}
          />
        )}
        {option.label}
      </div>
    );
  };

  const showClear =
    clearable && (isMulti ? selected.length > 0 : selectedValue !== '');

  const clearAffordance = showClear ? (
    <PickerClearButton
      title={strings.clear}
      className={classNames?.clearButton}
      onClear={() => {
        clearValue();
        returnFocus();
      }}
    />
  ) : undefined;

  const chips = (
    <PickerChips
      values={selected}
      labelOf={labelFor}
      titleOf={(v) => selectOptionText(labelFor(v))}
      maxTagCount={maxTagCount}
      onRemove={removeValue}
      moreTags={strings.moreTags}
      itemClassName={classNames?.item}
    />
  );

  const triggerBody = isMulti ? (
    tags || selected.length > 0 ? (
      chips
    ) : (
      <span data-slot='placeholder' x-class={[truncate, placeholderText]}>
        {placeholder ?? strings.placeholder}
      </span>
    )
  ) : selectedValue === '' ? (
    <span data-slot='placeholder' x-class={[truncate, placeholderText]}>{placeholder ?? strings.placeholder}</span>
  ) : (
    <span data-slot='value' x-class={[truncate, triggerLabel]}>{labelFor(selectedValue)}</span>
  );

  const hasVisibleOptions = !loading && navigableOptions.length > 0;

  const optionsList = virtual ? (
    <VirtualList
      ref={listRef}
      data-virtualized
      items={navigableOptions}
      groups={
        panelEntries.some((entry) => entry.kind === 'group')
          ? panelEntries.flatMap((entry, ei) =>
              entry.kind === 'group'
                ? [
                    {
                      startIndex: entryOffsets[ei] ?? 0,
                      key: `group-${entry.label}-${entryOffsets[ei] ?? 0}`,
                      render: () => (
                        <div data-slot='group-label' x-class={pickerGroupLabel}>{entry.label}</div>
                      ),
                    },
                  ]
                : []
            )
          : undefined
      }
      height={Math.min(LISTBOX_MAX_HEIGHT, navigableOptions.length * rowHeight)}
      itemHeight={rowHeight}
      overscan={overscan}
      renderItem={renderOption}
    />
  ) : (
    panelEntries.map((entry, ei) => {
      const base = entryOffsets[ei] ?? 0;
      if (entry.kind === 'option') {
        return renderOption(entry.option, base);
      }
      return (
        <div key={`group-${entry.label}`} data-slot='group' role='group' aria-label={entry.label}>
          <div data-slot='group-label' x-class={[groupLabelRow, pickerGroupLabel]}>{entry.label}</div>
          {entry.options.map((option, i) => renderOption(option, base + i))}
        </div>
      );
    })
  );

  const listboxBody = loading ? (
    <PickerPanelLoading label={strings.loading} spinner={<Spinner size='sm' />} />
  ) : (
    <PickerPanelEmpty label={strings.noMatch} />
  );

  const {
    disabled: disabledProp,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    ...restWithoutDisabled
  } = rest;
  const disabled = Boolean(disabledProp);

  const tagsInput = (
    <input
      ref={setTagsInputRef}
      data-slot='input'
      type='text'
      role='combobox'
      aria-haspopup='listbox'
      aria-expanded={open}
      aria-controls={id}
      aria-autocomplete='list'
      aria-activedescendant={activeDescendant}
      aria-label={ariaLabel ?? placeholder ?? strings.placeholder}
      aria-labelledby={ariaLabel ? undefined : ariaLabelledBy}
      placeholder={selected.length === 0 ? (placeholder ?? strings.placeholder) : ''}
      disabled={disabled}
      value={query}
      onChange={(e) => {
        setQuery(e.target.value);
        setOpen(true);
      }}
      onFocus={() => setOpen(true)}
      onClick={(e) => {
        e.stopPropagation();
        setOpen(true);
      }}
      onKeyDown={handleTagsKeyDown}
      x-class={[inlineInput, classNames?.searchInput]}
    />
  );

  return (
    <div x-class={wrapper}>
      {tags ? (
        <div
          {...(restWithoutDisabled as Omit<
            ComponentPropsWithoutRef<'div'>,
            'ref' | 'children' | 'contentEditable' | 'dangerouslySetInnerHTML'
          >)}
          ref={setTagsBoxRef}
          data-slot='trigger'
          style={floating.triggerStyle}
          aria-disabled={disabled || undefined}
          data-clearable={clearable || undefined}
          onPointerDown={floating.onTriggerPointerDown}
          onClick={() => {
            setOpen(true);
            searchRef.current?.focus();
          }}
          x-class={[pickerTrigger, trigger, fieldSizes[size], className, classNames?.trigger]}
        >
          {triggerBody}
          {tagsInput}
          {clearAffordance}
          <PickerCaret x-class={caret} />
        </div>
      ) : (
        <PickerTrigger
          {...rest}
          ref={setTriggerRef}
          behavior={floating}
          role='combobox'
          popup='listbox'
          open={open}
          controlsId={searchable ? listboxId : id}
          activeDescendant={activeDescendant}
          data-clearable={clearable || undefined}
          onKeyDown={handleKeyDown}
          caretClassName={caret}
          x-class={[trigger, fieldSizes[size], className, classNames?.trigger]}
        >
          {triggerBody}
          {clearAffordance}
        </PickerTrigger>
      )}
      {showPanelSearch ? (
        <FloatingPanel
          ref={panelRef}
          behavior={floating}
          placement='bottom-span'
          aria-busy={loading || undefined}
          visualClass={`${pickerPanelWidth} ${panelSearch}`}
          className={classNames?.content}
        >
          <input
            ref={searchRef}
            data-slot='input'
            type='text'
            aria-label={strings.searchLabel}
            placeholder={strings.searchPlaceholder}
            {...(hasVisibleOptions && {
              'aria-controls': listboxId,
              'aria-autocomplete': 'list' as const,
            })}
            aria-activedescendant={activeDescendant}
            x-class={[pickerSearchInput, classNames?.searchInput]}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleSearchKeyDown}
          />
          {hasVisibleOptions ? (
            <div
              id={listboxId}
              data-slot='list'
              role='listbox'
              aria-multiselectable={isMulti || undefined}
              aria-label={strings.listboxLabel}
              x-class={virtual ? undefined : listboxInner}
            >
              {optionsList}
            </div>
          ) : (
            listboxBody
          )}
        </FloatingPanel>
      ) : (
        <FloatingPanel
          ref={panelRef}
          behavior={floating}
          placement='bottom-span'
          id={id}
          role={hasVisibleOptions ? 'listbox' : undefined}
          aria-multiselectable={hasVisibleOptions && isMulti ? 'true' : undefined}
          aria-label={strings.listboxLabel}
          aria-busy={loading || undefined}
          visualClass={
            virtual
              ? `${pickerPanelWidth} ${pickerListboxVirtual}`
              : `${pickerPanelWidth} ${pickerListbox}`
          }
          className={classNames?.content}
        >
          {hasVisibleOptions ? optionsList : listboxBody}
        </FloatingPanel>
      )}
    </div>
  );
}

export type { SelectFloatingProps, SelectVirtualizedConfig };
