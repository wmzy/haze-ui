import type {
  ComponentPropsWithoutRef,
  KeyboardEvent as ReactKeyboardEvent,
  ReactNode,
  Ref,
} from 'react';
import type { ControlOrValue } from 'react-use-control';
import type { VirtualListHandle } from '../VirtualList';

import { css } from '@linaria/core';
import { Fragment, useCallback, useEffect, useId, useRef, useState } from 'react';
import { isControl, useControl, useThru, watch } from 'react-use-control';

import { FloatingPanel, useFloating } from '../../utils/floating';
import { getDirection, inlineAxisKeys } from '../../utils/direction';
import { useFocusScope } from '../../utils/focus-scope';
import { menuOptionStates } from '../../utils/menu-skins';
import { panelSurfaceBare, popoverPanelHidden } from '../../utils/panel-skin';
import {
  PICKER_ROW_HEIGHT,
  ChevronRight,
  PickerPanelEmpty,
  PickerPanelLoading,
  PickerTrigger,
  pickerArrowOpen,
  pickerCaret,
  pickerOptionSelected,
  pickerSearchInput,
  pickerVirtualRow,
} from '../../utils/picker-trigger';
import { useMergedRefs } from '../../utils/refs';
import Spinner from '../Spinner/Spinner';
import { truncate } from '../../utils/truncate';
import { usePanelQuery } from '../../utils/use-panel-query';
import { usePendingFocus } from '../../utils/use-pending-focus';
import { useSearchReport } from '../../utils/use-search-report';
import { useStrings } from '../LocaleProvider';
import { VirtualList } from '../VirtualList';

export type CascaderOption = {
  label: ReactNode;
  value: string;
  children?: CascaderOption[];
};

type CascaderVirtualizedConfig = {
  itemHeight?: number;
  overscan?: number;
};

type CascaderClassNames = {
  root?: string;
  trigger?: string;
  value?: string;
  placeholder?: string;
  separator?: string;
  icon?: string;
  content?: string;
  input?: string;
  columns?: string;
  column?: string;
  option?: string;
  label?: string;
  loading?: string;
  empty?: string;
};

type CascaderProps = {
  options: CascaderOption[];
  value?: ControlOrValue<string[]>;
  onChange?: (value: string[]) => void;
  placeholder?: string;
  changeOnSelect?: boolean;
  expandTrigger?: 'click' | 'hover';
  onSearch?: (query: string) => void;
  loading?: boolean;
  virtualized?: boolean | CascaderVirtualizedConfig;
  className?: string;
  classNames?: CascaderClassNames;
  ref?: Ref<HTMLButtonElement>;
} & Omit<ComponentPropsWithoutRef<'div'>, 'onChange' | 'className'>;

const wrapper = css`
  position: relative;
  display: inline-block;
  width: 100%;
  box-sizing: border-box;
`;

const trigger = css`
  gap: var(--haze-space-2);
  font-size: var(--haze-text-sm);
  padding: var(--haze-space-2) var(--haze-space-3);
  text-align: start;
`;

const triggerValue = css`
  flex: 1;
  min-width: 0;
  text-align: start;
`;

const triggerPlaceholder = css`
  color: var(--haze-color-text-muted);
`;

const separator = css`
  color: var(--haze-color-text-muted);
`;

const panel = css`
  display: flex;
  align-items: stretch;
  padding: var(--haze-space-1);
  color: var(--haze-color-text);
  font-family: var(--haze-font-sans);
`;

const panelSearch = css`
  padding: var(--haze-space-2);
  color: var(--haze-color-text);
  font-family: var(--haze-font-sans);
`;

const columnsStrip = css`
  display: flex;
  align-items: stretch;
`;

const column = css`
  display: flex;
  flex-direction: column;
  min-width: 160px;
  max-height: 220px;
  overflow-y: auto;
  padding-block: var(--haze-space-1);

  & + & {
    border-inline-start: 1px solid var(--haze-color-border);
    margin-inline-start: var(--haze-space-1);
    padding-inline-start: var(--haze-space-1);
  }
`;

const columnVirtual = css`
  max-height: none;
  overflow-y: visible;

  & + & {
    border-inline-start: 1px solid var(--haze-color-border);
    margin-inline-start: var(--haze-space-1);
    padding-inline-start: var(--haze-space-1);
  }
`;

const COLUMN_MAX_HEIGHT = 220;

const ITEM_ROW_HEIGHT = PICKER_ROW_HEIGHT;

const item = css`
  display: flex;
  align-items: center;
  gap: var(--haze-space-2);
  padding: var(--haze-space-2) var(--haze-space-3);
  border: none;
  background: none;
  border-radius: var(--haze-radius-sm);
  font-family: var(--haze-font-sans);
  font-size: var(--haze-text-sm);
  color: var(--haze-color-text);
  text-align: start;
  cursor: pointer;
  transition: background var(--haze-duration-fast);
`;

const itemLabel = css`
  flex: 1;
  min-width: 0;
`;


const ITEM_SELECTOR = '[role="menuitem"]';

function columnsOf(panel: HTMLElement | null): HTMLElement[] {
  return panel
    ? Array.from(panel.querySelectorAll<HTMLElement>('[data-haze-cascader-column]'))
    : [];
}

function itemsOf(column: HTMLElement | undefined): HTMLElement[] {
  return column
    ? Array.from(column.querySelectorAll<HTMLElement>(ITEM_SELECTOR))
    : [];
}

type PendingFocus = { level: number; index: number; value?: string };

export default function Cascader({
  options,
  value: valueControl,
  onChange,
  placeholder,
  changeOnSelect = false,
  expandTrigger = 'click',
  onSearch,
  loading = false,
  virtualized,
  className,
  classNames,
  ref,
  ...rest
}: CascaderProps) {
  const strings = useStrings('cascader');
  const searchStrings = useStrings('select');
  const [open, setOpen] = useControl(false, false);
  const controlled = isControl(valueControl);
  const [value, setValue] = useControl(
    useThru(
      controlled ? valueControl : undefined,
      watch((next) => onChange?.(next))
    ),
    controlled ? [] : valueControl ?? []
  );
  const [activePath, setActivePath] = useState<string[]>([]);
  const searchMode = onSearch !== undefined;
  const [query, setQuery] = usePanelQuery(open);
  const virtual = virtualized !== undefined && virtualized !== false;
  const virtualConfig = typeof virtualized === 'object' ? virtualized : undefined;
  const itemRowHeight = virtualConfig?.itemHeight ?? ITEM_ROW_HEIGHT;
  const overscan = virtualConfig?.overscan;

  const id = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const setTriggerRef = useMergedRefs(triggerRef, ref);
  const panelRef = useRef<HTMLDivElement>(null);
  const pendingFocus = usePendingFocus((pending: PendingFocus) => {
    const items = itemsOf(columnsOf(panelRef.current)[pending.level]);
    const index =
      pending.value !== undefined
        ? items.findIndex((el) => el.dataset.value === pending.value)
        : pending.index;
    const target = index >= 0 ? items[index] : items[0];
    if (!target) return false;
    target.focus();
    return true;
  });
  const searchRef = useRef<HTMLInputElement>(null);
  const listRefs = useRef(new Map<number, VirtualListHandle>());
  const focusedOpenRef = useRef(false);

  const floating = useFloating({
    open,
    setOpen,
    triggerRef,
    panelRef,
    animated: true,
  });

  const setScope = useFocusScope({
    enabled: open,
    autoFocus: false,
    returnFocus: true,
  });

  const prevOpenRef = useRef(false);
  useEffect(() => {
    const justOpened = open && !prevOpenRef.current;
    prevOpenRef.current = open;
    if (justOpened) setActivePath(value);
  }, [open, value]);

  useEffect(() => {
    if (!open) {
      focusedOpenRef.current = false;
      pendingFocus.clear();
      return;
    }
    if (!floating.shown) return;
    if (focusedOpenRef.current) return;
    const panel = panelRef.current;
    if (!panel) return;
    if (searchMode) {
      focusedOpenRef.current = true;
      searchRef.current?.focus();
      return;
    }
    const items = Array.from(panel.querySelectorAll<HTMLElement>(ITEM_SELECTOR));
    const level = value.length - 1;
    const last = value[level];
    let target: HTMLElement | undefined;
    if (last !== undefined) {
      if (virtual && listRefs.current.has(level)) {
        let levelOptions = options;
        for (let i = 0; i < level; i++) {
          levelOptions =
            levelOptions.find((o) => o.value === value[i])?.children ?? [];
        }
        const index = levelOptions.findIndex((o) => o.value === last);
        if (index >= 0) {
          listRefs.current.get(level)?.scrollToIndex(index, 'auto');
          focusedOpenRef.current = true;
          pendingFocus.request({ level, index, value: last });
          return;
        }
      }
      target = items.find(
        (el) => el.dataset.level === String(level) && el.dataset.value === last
      );
      if (!target) return;
    } else {
      target = items.find((el) => el.dataset.level === '0');
    }
    if (!target) return;
    focusedOpenRef.current = true;
    target.focus();
  }, [open, floating.shown, activePath, value, virtual, options, searchMode, pendingFocus]);

  useSearchReport(onSearch, query);

  const setPanelRef = useMergedRefs(panelRef, setScope);

  const setListRef = useCallback((level: number) => {
    return (handle: VirtualListHandle | null) => {
      if (handle) listRefs.current.set(level, handle);
      else listRefs.current.delete(level);
    };
  }, []);

  const columns: CascaderOption[][] = [options];
  for (const segment of activePath) {
    const children = columns
      .at(-1)!
      .find((option) => option.value === segment)?.children;
    if (!children?.length) break;
    columns.push(children);
  }

  const focusColumnItem = (level: number, index: number) => {
    const option = columns[level]?.[index];
    if (!option) return;
    if (virtual) {
      listRefs.current.get(level)?.scrollToIndex(index, 'auto');
      pendingFocus.request({ level, index, value: option.value });
      return;
    }
    const items = itemsOf(columnsOf(panelRef.current)[level]);
    items[index]?.focus();
  };

  const selectedPath: CascaderOption[] = [];
  let seek = options;
  for (const segment of value) {
    const found = seek.find((option) => option.value === segment);
    if (!found) break;
    selectedPath.push(found);
    seek = found.children ?? [];
  }

  const activate = (option: CascaderOption, level: number) => {
    const path = [...activePath.slice(0, level), option.value];
    if (option.children?.length) {
      setActivePath(path);
      if (changeOnSelect) setValue(path);
    } else {
      setValue(path);
      setOpen(false);
      triggerRef.current?.focus();
    }
  };

  const handleItemEnter = (option: CascaderOption, level: number) => {
    if (expandTrigger !== 'hover') return;
    setActivePath([...activePath.slice(0, level), option.value]);
  };

  const handleTriggerKeyDown = (e: ReactKeyboardEvent<HTMLButtonElement>) => {
    pickerArrowOpen(open, setOpen, e);
  };

  const handlePanelKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    const panel = panelRef.current;
    if (!panel) return;
    const active =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const itemEl = active?.closest<HTMLElement>(ITEM_SELECTOR) ?? undefined;
    const level = itemEl ? Number(itemEl.dataset.level) : 0;

    const { next: drillKey, prev: backKey } = inlineAxisKeys(
      'horizontal',
      getDirection(panel)
    );

    switch (e.key) {
      case 'ArrowDown':
      case 'ArrowUp': {
        e.preventDefault();
        const levelOptions = columns[level] ?? [];
        if (levelOptions.length === 0) return;
        const current = itemEl
          ? levelOptions.findIndex((o) => o.value === itemEl.dataset.value)
          : -1;
        const next =
          current < 0
            ? e.key === 'ArrowDown'
              ? 0
              : levelOptions.length - 1
            : (current + (e.key === 'ArrowDown' ? 1 : -1) + levelOptions.length) %
              levelOptions.length;
        focusColumnItem(level, next);
        return;
      }
      case drillKey: {
        if (itemEl?.getAttribute('aria-haspopup') !== 'true') return;
        e.preventDefault();
        setActivePath([...activePath.slice(0, level), itemEl.dataset.value!]);
        pendingFocus.request({ level: level + 1, index: 0 });
        return;
      }
      case backKey: {
        if (!itemEl || activePath.length === 0) return;
        e.preventDefault();
        const removed = activePath[activePath.length - 1]!;
        setActivePath(activePath.slice(0, -1));
        pendingFocus.request({
          level: activePath.length - 1,
          index: 0,
          value: removed,
        });
        return;
      }
      case 'Home':
      case 'End': {
        e.preventDefault();
        const levelOptions = columns[level] ?? [];
        if (levelOptions.length === 0) return;
        focusColumnItem(
          level,
          e.key === 'Home' ? 0 : levelOptions.length - 1
        );
        return;
      }
      case 'Enter': {
        if (!itemEl) return;
        e.preventDefault();
        const option = columns[level]?.find(
          (candidate) => candidate.value === itemEl.dataset.value
        );
        if (!option) return;
        if (option.children?.length) {
          setActivePath([...activePath.slice(0, level), option.value]);
          pendingFocus.request({ level: level + 1, index: 0 });
        } else {
          activate(option, level);
        }
        return;
      }
      case 'Escape':
      case 'Tab': {
        e.preventDefault();
        setOpen(false);
        return;
      }
    }
  };

  const renderColumnItem = (option: CascaderOption, level: number, index: number) => {
    const hasChildren = !!option.children?.length;
    const inPath = activePath[level] === option.value;
    return (
      <button
        key={option.value}
        data-slot='option'
        type='button'
        role='menuitem'
        tabIndex={-1}
        data-level={level}
        data-value={option.value}
        aria-haspopup={hasChildren ? 'true' : undefined}
        aria-expanded={hasChildren ? inPath : undefined}
        aria-setsize={virtual ? columns[level]?.length : undefined}
        aria-posinset={virtual ? index + 1 : undefined}
        x-class={[menuOptionStates, item, inPath && pickerOptionSelected, virtual && pickerVirtualRow, classNames?.option]}
        onClick={() => activate(option, level)}
        onMouseEnter={() => handleItemEnter(option, level)}
      >
        <span data-slot='label' x-class={[truncate, itemLabel, classNames?.label]}>{option.label}</span>
        {hasChildren && (
          <span role='img' data-slot='icon' x-class={[pickerCaret, classNames?.icon]} aria-label={strings.expand}>
            <ChevronRight />
          </span>
        )}
      </button>
    );
  };

  const columnsBody = columns.map((columnOptions, level) => (
    <div
      key={level}
      data-slot='column'
      role='menu'
      data-haze-cascader-column={level}
      x-class={[column, virtual && columnVirtual, classNames?.column]}
    >
      {virtual ? (
        <VirtualList
          ref={setListRef(level)}
          data-virtualized
          items={columnOptions}
          height={Math.min(
            COLUMN_MAX_HEIGHT,
            columnOptions.length * itemRowHeight
          )}
          itemHeight={itemRowHeight}
          overscan={overscan}
          renderItem={(option, i) => renderColumnItem(option, level, i)}
        />
      ) : (
        columnOptions.map((option, i) => renderColumnItem(option, level, i))
      )}
    </div>
  ));

  const panelBody = loading ? (
    <PickerPanelLoading label={searchStrings.loading} className={classNames?.loading} spinner={<Spinner size='sm' />} />
  ) : searchMode && options.length === 0 ? (
    <PickerPanelEmpty label={searchStrings.noMatch} className={classNames?.empty} />
  ) : (
    columnsBody
  );

  return (
    <div x-class={[wrapper, className, classNames?.root]} {...rest}>
      <PickerTrigger
        ref={setTriggerRef}
        behavior={floating}
        popup='menu'
        open={open}
        controlsId={id}
        onKeyDown={handleTriggerKeyDown}
        caretClassName={classNames?.icon}
        x-class={[trigger, classNames?.trigger]}
      >
        <span data-slot='value' x-class={[truncate, triggerValue, classNames?.value]}>
          {selectedPath.length === 0 ? (
            <span data-slot='placeholder' x-class={[triggerPlaceholder, classNames?.placeholder]}>{placeholder}</span>
          ) : (
            selectedPath.map((option, i) => (
              <Fragment key={option.value}>
                {i > 0 && (
                  <span data-slot='separator' x-class={[separator, classNames?.separator]}>{' / '}</span>
                )}
                {option.label}
              </Fragment>
            ))
          )}
        </span>
      </PickerTrigger>
      <FloatingPanel
        ref={setPanelRef}
        behavior={floating}
        placement='bottom'
        className={classNames?.content}
        id={searchMode ? undefined : id}
        role={searchMode || loading ? undefined : 'menu'}
        aria-busy={loading || undefined}
        visualClass={`${panelSurfaceBare} ${popoverPanelHidden} ${
          searchMode ? panelSearch : panel
        }`}
        onKeyDown={handlePanelKeyDown}
      >
        {searchMode ? (
          <>
            <input
              ref={searchRef}
              data-slot='input'
              type='text'
              aria-label={searchStrings.searchLabel}
              placeholder={searchStrings.searchPlaceholder}
              x-class={[pickerSearchInput, classNames?.input]}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <div
              id={id}
              data-slot='columns'
              role={!loading && options.length > 0 ? 'menu' : undefined}
              x-class={[columnsStrip, classNames?.columns]}
            >
              {panelBody}
            </div>
          </>
        ) : (
          panelBody
        )}
      </FloatingPanel>
    </div>
  );
}

export type { CascaderProps, CascaderVirtualizedConfig, CascaderClassNames };
