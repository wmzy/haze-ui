import type { ReactNode, Ref, RefObject } from 'react';
import type { ControlOrValue } from 'react-use-control';

import { css } from '@linaria/core';
import { Children, createContext, useContext, useEffect, useId, useMemo, useRef } from 'react';
import { useControl } from 'react-use-control';

import { fieldFocusRing } from '../../utils/field-skin';
import { focusListEdge, useMenuKeyboard, useRovingTabindex } from '../../utils/menuKeyboard';
import { menuOptionStates } from '../../utils/menu-skins';
import { PICKER_ROW_HEIGHT } from '../../utils/picker-trigger';
import { useMergedRefs } from '../../utils/refs';
import { stateOptionRow } from '../../utils/state-option-skin';
import Kbd from '../Kbd/Kbd';
import { useStrings } from '../LocaleProvider';
import { VirtualList } from '../VirtualList';

import {
  collectCommandItems,
  commandItemScore,
  flattenCommandChildren,
  isCommandItemElement,
  orderCommandChildren,
} from './command-filter';

type CommandContextValue = {
  query: string;
  setQuery: (q: string) => void;
  shouldFilter: boolean;
  inputRef: RefObject<HTMLInputElement | null>;
  listRef: RefObject<HTMLDivElement | null>;
  listId: string;
  onItemSelect?: () => void;
};

const OPTION_SELECTOR = '[role="option"]';

const CommandContext = createContext<CommandContextValue | undefined>(undefined);

function useCommandContext() {
  const ctx = useContext(CommandContext);
  if (!ctx) throw new Error('Command sub-components must be used within <Command>');
  return ctx;
}

type CommandProps = {
  query?: ControlOrValue<string>;
  shouldFilter?: boolean;
  onItemSelect?: () => void;
  children: ReactNode;
  className?: string;
};

const base = css`
  display: flex;
  flex-direction: column;
  border: var(--haze-command-border, 1px solid var(--haze-color-border));
  border-radius: var(--haze-radius-lg);
  background: var(--haze-color-bg);
  font-family: var(--haze-font-sans);
  overflow: hidden;
  width: 100%;
  max-width: var(--haze-command-width, 400px);
`;

export default function Command({
  query: queryControl,
  shouldFilter = true,
  onItemSelect,
  children,
  className,
}: CommandProps) {
  const [query, setQuery] = useControl(queryControl, '');
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const listId = useId();
  const value = useMemo(
    () => ({ query, setQuery, shouldFilter, onItemSelect, inputRef, listRef, listId }),
    [query, setQuery, shouldFilter, onItemSelect, listId]
  );

  return (
    <CommandContext.Provider value={value}>
      <div
        data-slot='command'
        x-class={[base, className]}
        role="combobox"
        aria-expanded={true}
        aria-controls={listId}
      >
        {children}
      </div>
    </CommandContext.Provider>
  );
}

type CommandInputProps = {
  placeholder?: string;
  className?: string;
  ref?: Ref<HTMLInputElement>;
};

const inputStyle = css`
  width: 100%;
  padding: var(--haze-space-3) var(--haze-space-4);
  border: none;
  border-bottom: 1px solid var(--haze-color-border);
  background: transparent;
  color: var(--haze-color-text);
  font-size: var(--haze-text-sm);
  font-family: var(--haze-font-sans);
  outline: none;

  &::placeholder {
    color: var(--haze-color-text-muted);
  }
`;

export function CommandInput({ placeholder, className, ref }: CommandInputProps) {
  const { query, setQuery, inputRef, listRef } = useCommandContext();
  const setInputRef = useMergedRefs(inputRef, ref);
  return (
    <input
      ref={setInputRef}
      data-slot='input'
      x-class={[inputStyle, fieldFocusRing, className]}
      type="text"
      placeholder={placeholder}
      value={query}
      onChange={(e) => setQuery(e.target.value)}
      onKeyDown={(e) => {
        if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
        e.preventDefault();
        focusListEdge(
          listRef.current,
          e.key === 'ArrowDown' ? 'first' : 'last',
          OPTION_SELECTOR
        );
      }}
    />
  );
}

type CommandListVirtualizedConfig = {
  itemHeight?: number;
  overscan?: number;
  height?: number;
};

type CommandListProps = {
  children: ReactNode;
  empty?: ReactNode;
  virtualized?: boolean | CommandListVirtualizedConfig;
  className?: string;
};

const ITEM_ROW_HEIGHT = PICKER_ROW_HEIGHT;

const LIST_MAX_HEIGHT = 300;

const listStyle = css`
  max-height: var(--haze-command-list-max-height, 300px);
  overflow-y: auto;
  padding: var(--haze-space-1);
`;

const listVirtualPort = css`
  padding: var(--haze-space-1);

  [data-index] > [data-slot='item'] {
    height: 100%;
    box-sizing: border-box;
  }
`;

const emptyStyle = css`
  padding: var(--haze-space-4) var(--haze-space-3);
`;

export function CommandList({
  children,
  empty,
  virtualized,
  className,
}: CommandListProps) {
  const { inputRef, listRef, listId, shouldFilter, query } = useCommandContext();
  const strings = useStrings('command');

  useRovingTabindex({ menuRef: listRef, active: true, selector: OPTION_SELECTOR });
  const handleKeyDown = useMenuKeyboard({
    menuRef: listRef,
    selector: OPTION_SELECTOR,
    onClose: () => inputRef.current?.focus(),
  });

  const items = collectCommandItems(children, CommandItem);
  const showEmpty =
    shouldFilter &&
    items.length > 0 &&
    !items.some((item) => commandItemScore(item.props, query) !== null);

  const flat = useMemo(
    () => flattenCommandChildren(children),
    [children]
  );
  const virtualEligible = flat.every((child) =>
    isCommandItemElement(child, CommandItem)
  );

  useEffect(() => {
    if (virtualized && !virtualEligible) {
      console.warn(
        "CommandList: `virtualized` supports flat <CommandItem> children only — rendering the list without virtualization."
      );
    }
  }, [virtualized, virtualEligible]);

  const ordered = useMemo(
    () => orderCommandChildren(flat, CommandItem, shouldFilter, query),
    [flat, shouldFilter, query]
  );

  const emptyRow = showEmpty && (
    <div data-slot='empty' role="option" aria-selected={false} aria-disabled="true" x-class={[stateOptionRow, emptyStyle]}>
      {empty ?? strings.noResults}
    </div>
  );

  if (virtualized && virtualEligible) {
    const config = typeof virtualized === 'object' ? virtualized : undefined;
    const rowHeight = config?.itemHeight ?? ITEM_ROW_HEIGHT;
    const virtualItems = ordered.filter((child) =>
      isCommandItemElement(child, CommandItem)
    );
    return (
      <div
        ref={listRef}
        data-slot='list'
        x-class={[className]}
        role="listbox"
        id={listId}
        onKeyDown={handleKeyDown}
      >
        {virtualItems.length > 0 ? (
          <VirtualList
            data-virtualized
            items={virtualItems}
            height={Math.min(
              config?.height ?? LIST_MAX_HEIGHT,
              virtualItems.length * rowHeight
            )}
            itemHeight={rowHeight}
            overscan={config?.overscan}
            renderItem={(item) => item}
            className={listVirtualPort}
          />
        ) : (
          emptyRow
        )}
      </div>
    );
  }

  return (
    <div
      ref={listRef}
      data-slot='list'
      x-class={[listStyle, className]}
      role="listbox"
      id={listId}
      onKeyDown={handleKeyDown}
    >
      {ordered}
      {emptyRow}
    </div>
  );
}

type CommandGroupProps = {
  heading?: ReactNode;
  className?: string;
  children?: ReactNode;
};

const groupHeading = css`
  position: sticky;
  top: 0;
  z-index: var(--haze-z-local-1);
  box-sizing: border-box;
  background: var(--haze-color-bg);
  border-bottom: 1px solid var(--haze-color-border);
  padding: var(--haze-space-1) var(--haze-space-3);
  font-size: var(--haze-text-xs);
  color: var(--haze-color-text-muted);
`;

export function CommandGroup({ heading, children, className }: CommandGroupProps) {
  const { shouldFilter, query } = useCommandContext();
  const headingId = useId();

  const items = collectCommandItems(children, CommandItem);
  const visible =
    items.length === 0
      ? Children.count(children) > 0
      : !shouldFilter || items.some((item) => commandItemScore(item.props, query) !== null);
  if (!visible) return null;

  const ordered = orderCommandChildren(
    flattenCommandChildren(children),
    CommandItem,
    shouldFilter,
    query
  );

  return (
    <div
      data-slot='group'
      role="group"
      aria-labelledby={heading !== undefined ? headingId : undefined}
      x-class={[className]}
    >
      {heading !== undefined && (
        <div id={headingId} data-slot='group-label' x-class={[groupHeading]}>
          {heading}
        </div>
      )}
      {ordered}
    </div>
  );
}

type CommandItemProps = {
  children: ReactNode;
  value?: string;
  keywords?: readonly string[];
  shortcut?: string;
  className?: string;
  onSelect?: () => void;
};

const itemStyle = css`
  padding: var(--haze-space-2) var(--haze-space-3);
  border-radius: var(--haze-radius-md);
  font-size: var(--haze-text-sm);
  color: var(--haze-color-text);
  cursor: pointer;
  transition: background var(--haze-duration-fast);
`;

const itemWithShortcut = css`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--haze-space-3);
`;

export function CommandItem({
  children,
  value,
  keywords,
  shortcut,
  className,
  onSelect,
}: CommandItemProps) {
  const { shouldFilter, query, onItemSelect } = useCommandContext();
  const visible =
    !shouldFilter || commandItemScore({ value, keywords, children }, query) !== null;

  if (!visible) return null;

  const activate = () => {
    onSelect?.();
    onItemSelect?.();
  };

  return (
    <div
      data-slot='item'
      x-class={[menuOptionStates, itemStyle, shortcut !== undefined && itemWithShortcut, className]}
      role="option"
      tabIndex={-1}
      onClick={activate}
      onKeyDown={(e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault();
        activate();
      }}
    >
      {children}
      {shortcut !== undefined && <Kbd size="sm">{shortcut}</Kbd>}
    </div>
  );
}

export type {
  CommandProps,
  CommandInputProps,
  CommandListProps,
  CommandListVirtualizedConfig,
  CommandGroupProps,
  CommandItemProps,
};
