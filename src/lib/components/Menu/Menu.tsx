import type { KeyboardEvent as ReactKeyboardEvent, ReactNode, Ref } from 'react';
import type { ControlOrValue } from 'react-use-control';
import type { MenuDataItem } from '../../utils/menuItems';
import type { VirtualListHandle } from '../VirtualList';
import type { MenuClassNames } from './MenuContext';

import { css } from '@linaria/core';
import { useEffect, useRef } from 'react';
import { useControl } from 'react-use-control';

import { axisMoveTarget } from '../../utils/axis-traversal';
import { classnames } from '../../utils/classnames';
import { getDirection } from '../../utils/direction';
import { FloatingPanel } from '../../utils/floating';
import { useMenuPanel } from '../../utils/menu-panel';
import { resolveMenuKey, typeaheadTarget, useTypeahead } from '../../utils/menuKeyboard';
import { renderMenuDataItems } from '../../utils/menuItems';
import { menuPanelLg } from '../../utils/menu-skins';
import { PICKER_ROW_HEIGHT } from '../../utils/picker-trigger';
import { reactNodeText } from '../../utils/text';
import { usePendingFocus } from '../../utils/use-pending-focus';
import { mergeClassNames, useConfigDefaults } from '../ConfigProvider/useConfigDefaults';
import { VirtualList } from '../VirtualList';

import MenuCheckboxItem from './MenuCheckboxItem';
import MenuDivider from './MenuDivider';
import MenuGroup from './MenuGroup';
import MenuItem from './MenuItem';
import MenuRadioGroup from './MenuRadioGroup';
import MenuRadioItem from './MenuRadioItem';
import MenuSub from './MenuSub';
import MenuSubContent from './MenuSubContent';
import MenuSubTrigger from './MenuSubTrigger';

import { MenuClassNamesProvider } from './MenuContext';

type MenuProps = {
  open?: ControlOrValue<boolean>;
  trigger?: ReactNode;
  items?: MenuDataItem[];
  virtualized?: boolean;
  classNames?: MenuClassNames;
  className?: string;
  children?: ReactNode;
  ref?: Ref<HTMLDivElement>;
};

const container = css`
  position: relative;
  display: inline-flex;
`;

const menuFamily = {
  Item: MenuItem,
  CheckboxItem: MenuCheckboxItem,
  RadioGroup: MenuRadioGroup,
  RadioItem: MenuRadioItem,
  Group: MenuGroup,
  Divider: MenuDivider,
  Sub: MenuSub,
  SubTrigger: MenuSubTrigger,
  SubContent: MenuSubContent,
};

const VIRTUAL_ROW_HEIGHT = PICKER_ROW_HEIGHT;

const VIRTUAL_MAX_HEIGHT = 296;

const virtualizedBody = css`
  & [data-index] > :where(
      [data-slot='menu-item'],
      [data-slot='menu-checkbox-item'],
      [data-slot='menu-radio-item'],
      [data-slot='menu-sub']
    ) {
    height: 100%;
    box-sizing: border-box;
  }

  & [data-index] > [data-slot='menu-sub'] > [data-slot='menu-sub-trigger'] {
    height: 100%;
    box-sizing: border-box;
  }
`;

function menuEntryText(entry: MenuDataItem): string {
  return entry.type === 'divider' ? '' : reactNodeText(entry.label);
}

function isFocusableEntry(entry: MenuDataItem): boolean {
  return (
    entry.type !== 'divider' &&
    entry.type !== 'group' &&
    entry.disabled !== true
  );
}

function renderVirtualRow(entry: MenuDataItem) {
  return renderMenuDataItems([entry], menuFamily);
}

export default function Menu({
  open: openControl,
  trigger,
  items,
  virtualized,
  classNames,
  className,
  children,
  ref,
}: MenuProps) {
  const [open, setOpen] = useControl(openControl, false);
  const config = useConfigDefaults('Menu');
  const resolvedClassNames = mergeClassNames(config, classNames);
  const triggerRef = useRef<HTMLSpanElement>(null);

  const { floating, handleKeyDown, panelRef, setPanelRef } = useMenuPanel({
    open,
    setOpen,
    triggerRef,
  });

  const hasGroups = items?.some((entry) => entry.type === 'group') ?? false;
  const virtual = virtualized === true && items !== undefined && !hasGroups;

  useEffect(() => {
    if (!virtualized) return;
    if (items === undefined) {
      console.error(
        'Menu: `virtualized` requires the data-driven `items` API; composed children render through the plain DOM path.'
      );
      return;
    }
    if (hasGroups) {
      console.error(
        'Menu: `virtualized` does not support `group` entries — group/radio-group semantics need their DOM wrapper. The menu renders through the plain DOM path.'
      );
    }
  }, [virtualized, items, hasGroups]);

  const listRef = useRef<VirtualListHandle>(null);
  const pendingFocus = usePendingFocus((index: number) => {
    const panel = panelRef.current;
    if (!panel) return false;
    const row = panel.querySelector<HTMLElement>(`[data-index="${index}"]`);
    const item = row?.querySelector<HTMLElement>(
      '[role^="menuitem"]:not([disabled])'
    );
    if (!item) return false;
    item.focus();
    return true;
  });

  function focusVirtualRow(index: number) {
    listRef.current?.scrollToIndex(index, 'auto');
    pendingFocus.request(index);
  }

  const pushTyped = useTypeahead();

  function handleVirtualKeyDown(event: ReactKeyboardEvent) {
    const panel = panelRef.current;
    const rows = items;
    if (!panel || rows === undefined || rows.length === 0) return;
    const target = event.target;
    if (
      event.key !== 'Tab' &&
      target instanceof Element &&
      target.closest('[role="menu"]') !== panel
    ) {
      return;
    }

    const active = document.activeElement;
    const rowEl =
      active instanceof HTMLElement
        ? active.closest<HTMLElement>('[data-index]')
        : null;
    const current =
      rowEl && panel.contains(rowEl) ? Number(rowEl.dataset.index) : -1;

    const action = resolveMenuKey(event, {
      orientation: 'vertical',
      dir: getDirection(panel),
    });
    if (!action || action.kind === 'activate') return;

    const focusableRow = (index: number): MenuDataItem | undefined => {
      const row = rows[index];
      return row !== undefined && isFocusableEntry(row) ? row : undefined;
    };

    event.preventDefault();
    switch (action.kind) {
      case 'move': {
        const index = axisMoveTarget(action.move, {
          current,
          length: rows.length,
          isFocusable: (index) => focusableRow(index) !== undefined,
        });
        if (index >= 0) focusVirtualRow(index);
        return;
      }
      case 'close':
        setOpen(false);
        return;
      case 'typeahead': {
        const match = typeaheadTarget(
          rows.length,
          current,
          pushTyped(action.char),
          (index) => {
            const row = focusableRow(index);
            return row && menuEntryText(row);
          }
        );
        if (match >= 0) focusVirtualRow(match);
      }
    }
  }

  return (
    <MenuClassNamesProvider value={resolvedClassNames}>
      <div ref={ref} data-slot='menu' x-class={[container, resolvedClassNames?.root]}>
        <span
          ref={triggerRef}
          data-slot='trigger'
          style={floating.triggerStyle}
          className={resolvedClassNames?.trigger}
          onPointerDown={floating.onTriggerPointerDown}
          onClick={floating.onTriggerClick}
        >
          {trigger}
        </span>
        <FloatingPanel
          ref={setPanelRef}
          behavior={floating}
          placement="bottom"
          role="menu"
          visualClass={menuPanelLg}
          className={classnames(className, resolvedClassNames?.panel)}
          onKeyDown={virtual ? handleVirtualKeyDown : handleKeyDown}
        >
          {virtual ? (
            <VirtualList
              ref={listRef}
              data-virtualized
              items={items}
              height={Math.min(VIRTUAL_MAX_HEIGHT, items.length * VIRTUAL_ROW_HEIGHT)}
              itemHeight={VIRTUAL_ROW_HEIGHT}
              renderItem={renderVirtualRow}
              className={virtualizedBody}
            />
          ) : items !== undefined ? (
            renderMenuDataItems(items, menuFamily)
          ) : (
            children
          )}
        </FloatingPanel>
      </div>
    </MenuClassNamesProvider>
  );
}

export type { MenuProps };
export type { MenuDataItem };
