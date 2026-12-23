import type {
  ComponentPropsWithoutRef,
  KeyboardEvent as ReactKeyboardEvent,
  Ref,
  SetStateAction,
} from 'react';
import type { Control, ControlOrValue } from 'react-use-control';
import type { TreeNodeData, TreeVirtualizedConfig } from '../Tree/types';

import { css } from '@linaria/core';
import { useDeferredValue, useEffect, useId, useMemo, useRef, useState } from 'react';
import { isControl, useControl, useThru, watch } from 'react-use-control';

import { FloatingPanel, useFloating } from '../../utils/floating';
import { useFocusScope } from '../../utils/focus-scope';
import { focusListEdge } from '../../utils/menuKeyboard';
import { panelSurfaceBare, popoverPanelHidden } from '../../utils/panel-skin';
import { PickerChips, PickerClearButton } from '../../utils/picker-chips';
import {
  PickerTrigger,
  pickerArrowOpen,
  pickerPanelWidth,
  pickerSearchInput,
} from '../../utils/picker-trigger';
import { useMergedRefs } from '../../utils/refs';
import { truncate } from '../../utils/truncate';
import { usePanelQuery } from '../../utils/use-panel-query';
import {
  descendantKeysOf,
  findNodeByKey,
  flattenTreeData,
  mergeLoadedChildren,
  parentKeysOf,
} from '../../utils/tree-utils';
import { useStrings } from '../LocaleProvider';
import Tree from '../Tree/Tree';

type StatePair<T> = [T, (next: SetStateAction<T>) => void];

type TreeSelectProps = {
  treeData: TreeNodeData[];
  value?: ControlOrValue<string | string[]>;
  onChange?: (value: string | string[]) => void;
  placeholder?: string;
  multiple?: boolean;
  checkStrictly?: boolean;
  allowClear?: boolean;
  showSearch?: boolean;
  treeDefaultExpandAll?: boolean;
  treeExpandedKeys?: ControlOrValue<string[]>;
  onTreeExpand?: (
    expandedKeys: string[],
    info: { expanded: boolean; node: TreeNodeData }
  ) => void;
  maxTagCount?: number;
  virtualized?: boolean | TreeVirtualizedConfig;
  loadData?: (node: TreeNodeData) => Promise<TreeNodeData[]>;
  disabled?: boolean;
  className?: string;
  ref?: Ref<HTMLButtonElement>;
} & Omit<
  ComponentPropsWithoutRef<'button'>,
  'value' | 'onChange' | 'type' | 'children' | 'className' | 'disabled'
>;

const wrapper = css`
  position: relative;
  display: inline-block;
  width: 100%;
  box-sizing: border-box;
`;

const trigger = css`
  flex-wrap: wrap;
  gap: var(--haze-space-1);
  font-size: var(--haze-text-sm);
  padding: var(--haze-space-2) var(--haze-space-3);

  &:hover {
    border-color: var(--haze-color-border-hover);
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const triggerValue = css`
  flex: 1;
  min-width: 0;
  text-align: start;
`;

const placeholderText = css`
  color: var(--haze-color-text-muted);
`;

const triggerCaret = css`
  margin-inline-start: auto;
  pointer-events: none;
`;

const panel = css`
  padding: var(--haze-space-2);
  color: var(--haze-color-text);
  font-family: var(--haze-font-sans);
`;

const treeHost = css`
  min-width: 180px;
  max-height: 280px;
`;

function toKeys(
  value: string | string[] | undefined,
  data: TreeNodeData[],
  multiple: boolean,
  checkStrictly: boolean
): string[] {
  if (value === undefined || value === '') return [];
  const raw = Array.isArray(value) ? value : [value];
  if (!multiple || checkStrictly) return raw;
  const out = new Set<string>();
  for (const key of raw) {
    out.add(key);
    const node = findNodeByKey(data, key);
    if (node) {
      for (const descendant of descendantKeysOf(node)) out.add(descendant);
    }
  }
  return [...out];
}

function adaptConsumerState(
  state: StatePair<string | string[]>,
  options: { multiple: boolean; checkStrictly: boolean; data: TreeNodeData[] }
): StatePair<string[]> {
  const [value, setValue] = state;
  const read = () =>
    toKeys(value, options.data, options.multiple, options.checkStrictly);
  return [
    read(),
    (next: SetStateAction<string[]>) => {
      const nextKeys = typeof next === 'function' ? next(read()) : next;
      setValue(options.multiple ? nextKeys : nextKeys[0] ?? '');
    },
  ];
}

export default function TreeSelect({
  treeData,
  value: valueControl,
  onChange,
  placeholder,
  multiple = false,
  checkStrictly = false,
  allowClear = false,
  showSearch = false,
  treeDefaultExpandAll = false,
  treeExpandedKeys,
  onTreeExpand,
  maxTagCount,
  virtualized,
  loadData,
  disabled = false,
  className,
  ref,
  ...rest
}: TreeSelectProps) {
  const strings = useStrings('treeSelect');
  const [open, setOpen] = useControl(false, false);

  const [loadedChildren, setLoadedChildren] = useState<
    Record<string, TreeNodeData[]>
  >({});
  const handleLoadData = useMemo(
    () =>
      loadData
        ? (node: TreeNodeData) =>
            loadData(node).then((children) => {
              setLoadedChildren((prev) => ({ ...prev, [node.key]: children }));
              return children;
            })
        : undefined,
    [loadData]
  );
  const labelData = useMemo(
    () => mergeLoadedChildren(treeData, loadedChildren),
    [treeData, loadedChildren]
  );
  const nodeByKey = useMemo(
    () =>
      new Map(
        flattenTreeData(labelData).map((node) => [node.key, node] as const)
      ),
    [labelData]
  );

  const controlled = isControl(valueControl);
  const [keys, setKeys, keysControl] = useControl<string[]>(
    useThru<string[]>(
      controlled ? (valueControl as unknown as Control<string[]>) : undefined,
      (state: StatePair<string[]>) =>
        watch((next: string[]) =>
          onChange?.(multiple ? next : next[0] ?? '')
        )(
          adaptConsumerState(
            state as unknown as StatePair<string | string[]>,
            {
              multiple,
              checkStrictly,
              data: labelData,
            }
          )
        )
    ),
    controlled
      ? []
      : toKeys(
          valueControl,
          labelData,
          multiple,
          checkStrictly
        )
  );

  const [query, setQuery] = usePanelQuery(open);
  const deferredQuery = useDeferredValue(query);

  const id = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const setTriggerRef = useMergedRefs(triggerRef, ref);
  const panelRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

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
  const setPanelRef = useMergedRefs(panelRef, setScope);

  const focusedOpenRef = useRef(false);
  useEffect(() => {
    if (!open) {
      focusedOpenRef.current = false;
      return;
    }
    if (!floating.shown || focusedOpenRef.current) return;
    focusedOpenRef.current = true;
    if (showSearch) {
      searchRef.current?.focus();
      return;
    }
    const panel = panelRef.current;
    if (!panel) return;
    const items = Array.from(
      panel.querySelectorAll<HTMLElement>('[role="treeitem"]')
    );
    const selectedKey = !multiple && keys.length > 0 ? keys[0] : undefined;
    const target =
      (selectedKey !== undefined
        ? items.find((el) => el.dataset.treeKey === selectedKey)
        : undefined) ?? items[0];
    target?.focus();
  }, [open, floating.shown, showSearch, multiple, keys]);

  const handleTriggerKeyDown = (e: ReactKeyboardEvent<HTMLButtonElement>) => {
    pickerArrowOpen(open, setOpen, e);
  };

  const handlePanelKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape' || e.key === 'Tab') {
      e.preventDefault();
      setOpen(false);
    }
  };

  const handleSearchKeyDown = (e: ReactKeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'ArrowDown') return;
    const first = focusListEdge(
      panelRef.current,
      'first',
      '[role="treeitem"]:not([aria-disabled="true"])'
    );
    if (first) e.preventDefault();
  };

  const handleTreeSelect = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  const clearValue = () => {
    setKeys([]);
    triggerRef.current?.focus();
  };

  const removeKey = (key: string) => {
    if (checkStrictly) {
      setKeys(keys.filter((k) => k !== key));
      return;
    }
    const node = nodeByKey.get(key);
    const drop = new Set([key, ...(node ? descendantKeysOf(node) : [])]);
    setKeys(keys.filter((k) => !drop.has(k)));
  };

  const selectedNode = !multiple && keys.length > 0 ? nodeByKey.get(keys[0] ?? '') : undefined;

  const showClear = allowClear && !disabled && keys.length > 0;

  const labelText = (key: string): string => {
    const node = nodeByKey.get(key);
    if (!node) return key;
    return typeof node.title === 'string' ? node.title : node.key;
  };

  const allParentKeys = useMemo(() => parentKeysOf(treeData), [treeData]);

  const triggerBody = multiple ? (
    keys.length === 0 ? (
      <span data-slot='placeholder' x-class={placeholderText}>
        {placeholder ?? strings.placeholder}
      </span>
    ) : (
      <PickerChips
        values={keys}
        labelOf={labelText}
        titleOf={labelText}
        maxTagCount={maxTagCount}
        onRemove={removeKey}
        moreTags={strings.moreTags}
      />
    )
  ) : selectedNode ? (
    <span data-slot='value' x-class={[truncate, triggerValue]}>{selectedNode.title ?? selectedNode.key}</span>
  ) : (
    <span data-slot='placeholder' x-class={[truncate, triggerValue, placeholderText]}>
      {placeholder ?? strings.placeholder}
    </span>
  );

  const clearAffordance = showClear ? (
    <PickerClearButton title={strings.clear} onClear={clearValue} />
  ) : undefined;

  return (
    <div x-class={wrapper}>
      <PickerTrigger
        {...rest}
        ref={setTriggerRef}
        behavior={floating}
        role='combobox'
        popup='tree'
        open={open}
        controlsId={id}
        disabled={disabled}
        data-clearable={allowClear || undefined}
        onKeyDown={handleTriggerKeyDown}
        caretClassName={triggerCaret}
        x-class={[trigger, className]}
      >
        {triggerBody}
        {clearAffordance}
      </PickerTrigger>
      <FloatingPanel
        ref={setPanelRef}
        behavior={floating}
        placement='bottom'
        visualClass={`${pickerPanelWidth} ${panelSurfaceBare} ${popoverPanelHidden} ${panel}`}
        onKeyDown={handlePanelKeyDown}
      >
        <div id={id}>
          {showSearch && (
            <input
              ref={searchRef}
              data-slot='input'
              type='text'
              aria-label={strings.searchLabel}
              placeholder={strings.searchPlaceholder}
              x-class={pickerSearchInput}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleSearchKeyDown}
            />
          )}
          <Tree
            className={treeHost}
            treeData={treeData}
            checkable={multiple}
            checkStrictly={checkStrictly}
            selectable={!multiple}
            blockNode
            disabled={disabled}
            virtualized={virtualized}
            loadData={handleLoadData}
            searchValue={showSearch && deferredQuery !== '' ? deferredQuery : undefined}
            selectedKeys={multiple ? undefined : keysControl}
            checkedKeys={multiple ? keysControl : undefined}
            expandedKeys={
              treeExpandedKeys ?? (treeDefaultExpandAll ? allParentKeys : undefined)
            }
            onExpand={onTreeExpand}
            onSelect={multiple ? undefined : handleTreeSelect}
          />
        </div>
      </FloatingPanel>
    </div>
  );
}

export type { TreeSelectProps, TreeVirtualizedConfig };
