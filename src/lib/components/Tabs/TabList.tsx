import type {
  KeyboardEvent as ReactKeyboardEvent,
  RefObject,
  ReactNode,
} from 'react';
import type { MenuDataItem } from '../Menu';

import type { TabMeta } from './tab-metas';

import { css } from '@linaria/core';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useControl } from 'react-use-control';

import { useResizeObserver } from '../../hooks/useResizeObserver';
import { axisMove, axisMoveTarget } from '../../utils/axis-traversal';
import { getDirection } from '../../utils/direction';
import { focusRingVisible } from '../../utils/focus-ring';
import { useMergedRefs } from '../../utils/refs';

import { Menu } from '../Menu';
import { useStrings } from '../LocaleProvider';


import { collectTabMetas } from './tab-metas';
import { TabStatusDot } from './Tab';

import { useTabsContext } from './TabsContext';
import { listVariants } from './tabs-styles';

type TabListProps = {
  className?: string;
  listRef?: RefObject<HTMLDivElement | null>;
  overflowLabel?: string;
  children: ReactNode;
  tabMetas?: TabMeta[];
};

const base = css`
  position: relative;
  display: flex;
  overflow-x: auto;
  overflow-y: hidden;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }

  @container tabs (max-width: 30rem) {
    & [role='tab'] {
      padding-inline: var(--haze-space-2);
    }
  }
`;

const grow = css`
  flex: 1 1 auto;
  min-width: 0;
`;

const bar = css`
  display: flex;
  align-items: stretch;
`;

const overflowArea = css`
  display: flex;
  align-items: center;
  flex: none;
  padding-inline: var(--haze-space-1);
`;

const overflowAreaLine = css`
  border-bottom: 1px solid var(--haze-color-border);
`;

const stripButton = css`
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: var(--haze-space-6);
  height: var(--haze-space-6);
  border: none;
  border-radius: var(--haze-radius-sm);
  background: transparent;
  color: var(--haze-color-text-muted);
  font-family: var(--haze-font-sans);
  font-size: var(--haze-text-lg);
  line-height: 1;
  cursor: pointer;
  padding: 0 var(--haze-space-1);

  &:hover {
    color: var(--haze-color-text);
    background: var(--haze-color-bg-subtle);
  }


  @media (forced-colors: active) {
    &:focus-visible {
      outline-offset: -2px;
    }
  }
`;

const menuTabLabel = css`
  display: inline-flex;
  align-items: center;
  gap: var(--haze-space-2);
`;

const TAB_SELECTOR = '[role="tab"]:not([disabled]):not([aria-disabled="true"])';

export default function TabList({
  className,
  listRef: listRefProp,
  overflowLabel,
  children,
  tabMetas,
}: TabListProps) {
  const { value, setValue, variant, addable, classNames } = useTabsContext();
  const strings = useStrings('tabs');
  const internalListRef = useRef<HTMLDivElement>(null);
  const listRef = listRefProp ?? internalListRef;
  const [observeRef, resizeEntry] = useResizeObserver<HTMLDivElement>();
  const stripRef = useMergedRefs(listRef, observeRef);
  const [overflowing, setOverflowing] = useState(false);

  const [, setMenuOpen, menuOpenControl] = useControl(undefined, false);

  const tabMetasResolved = useMemo(
    () => tabMetas ?? collectTabMetas(children),
    [tabMetas, children]
  );

  const overflowItems = useMemo<MenuDataItem[]>(() => {
    if (tabMetasResolved.length === 0) return [];
    return [
      {
        type: 'group',
        key: `tab-list-overflow-${value}`,
        value,
        onValueChange: (next: string) => {
          setValue(next);
          setMenuOpen(false);
        },
        children: tabMetasResolved.map((meta) => ({
          type: 'radio' as const,
          key: meta.value,
          value: meta.value,
          icon: meta.icon,
          disabled: meta.disabled,
          label: meta.status ? (
            <span x-class={menuTabLabel}>
              <TabStatusDot status={meta.status} />
              {meta.label}
            </span>
          ) : (
            meta.label
          ),
        })),
      },
    ];
  }, [tabMetasResolved, value, setValue, setMenuOpen]);

  const measure = useCallback(() => {
    const el = listRef.current;
    if (!el) return;
    setOverflowing(el.scrollWidth > el.clientWidth + 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- listRef is a stable ref container; reading .current at effect/event time needs no dependency.
  }, []);

  useEffect(() => {
    measure();
  }, [measure, children, resizeEntry]);

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const tabs = Array.from(
      listRef.current?.querySelectorAll<HTMLElement>(TAB_SELECTOR) ?? []
    );
    if (tabs.length === 0) return;
    const move = axisMove(event.key, 'horizontal', getDirection(listRef.current));
    if (!move) return;
    const active = document.activeElement;
    const target = axisMoveTarget(move, {
      current: tabs.findIndex((tab) => tab.contains(active)),
      length: tabs.length,
    });

    event.preventDefault();
    const tab = tabs[target];
    if (!tab) return;
    tab.focus();
    setValue(tab.dataset.hazeTabValue ?? '');
  };

  return (
    <div data-slot='tab-bar' x-class={bar}>
      <div
        ref={stripRef}
        data-slot='tab-list'
        data-variant={variant}
        role='tablist'
        onKeyDown={handleKeyDown}
        x-class={[
          base,
          variant !== 'pill' && grow,
          listVariants[variant],
          className,
          classNames?.list,
        ]}
      >
        {children}
      </div>
      {overflowing && tabMetasResolved.length > 0 && (
        <div
          data-slot='tab-overflow'
          x-class={[overflowArea, variant === 'line' && overflowAreaLine]}
        >
          <Menu
            open={menuOpenControl}
            trigger={
              <button
                type='button'
                aria-label={overflowLabel ?? strings.moreTabs}
                x-class={[stripButton, focusRingVisible]}
              >
                <span aria-hidden='true'>⋯</span>
              </button>
            }
            items={overflowItems}
          />
        </div>
      )}
      {addable && (
        <div
          data-slot='tab-add'
          x-class={[overflowArea, variant === 'line' && overflowAreaLine]}
        >
          <button
            type='button'
            aria-label={addable.addLabel ?? strings.addTab}
            onClick={() => addable.onAdd?.()}
            x-class={[stripButton, focusRingVisible]}
          >
            <span aria-hidden='true'>+</span>
          </button>
        </div>
      )}
    </div>
  );
}

export type { TabListProps };
