import type { ComponentPropsWithoutRef, KeyboardEvent as ReactKeyboardEvent, ReactNode, RefObject } from 'react';

import { css } from '@linaria/core';
import { useCallback, useRef } from 'react';

import { moveFocusInAxis, useRovingTabindex } from '../../utils/menuKeyboard';

import { ToolbarProvider } from './ToolbarContext';

const TOOLBAR_ITEM_SELECTOR = '[data-haze-toolbar-item]:not([disabled])';

type ToolbarProps = {
  orientation?: 'horizontal' | 'vertical';
  /** Stretch to the parent and truncate overflowing items via container queries. */
  responsive?: boolean;
  className?: string;
  children: ReactNode;
} & Omit<ComponentPropsWithoutRef<'div'>, 'className' | 'children'>;

const toolbar = css`
  display: inline-flex;
  align-items: center;
  gap: var(--haze-space-1);
  max-width: 100%;
`;

const vertical = css`
  flex-direction: column;
  align-items: stretch;
`;

const responsiveToolbar = css`
  display: flex;
  width: 100%;
  min-width: 0;
  container-type: inline-size;
  container-name: toolbar;

  & > * {
    min-width: 0;
  }

  @container toolbar (max-width: 24rem) {
    & [data-haze-toolbar-item] {
      flex-shrink: 1;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }
`;

function useToolbarKeyboard(
  orientation: 'horizontal' | 'vertical',
  toolbarRef: RefObject<HTMLElement | null>
) {
  return useCallback(
    (event: ReactKeyboardEvent) =>
      moveFocusInAxis(event, {
        container: toolbarRef.current,
        orientation,
        selector: TOOLBAR_ITEM_SELECTOR,
      }),
    [orientation, toolbarRef]
  );
}

export default function Toolbar({
  orientation = 'horizontal',
  responsive = false,
  className,
  children,
  ...rest
}: ToolbarProps) {
  const toolbarRef = useRef<HTMLDivElement>(null);
  useRovingTabindex({ menuRef: toolbarRef, active: true, selector: TOOLBAR_ITEM_SELECTOR });
  const handleKeyDown = useToolbarKeyboard(orientation, toolbarRef);

  return (
    <ToolbarProvider value={orientation}>
      <div
        ref={toolbarRef}
        data-slot="toolbar"
        data-responsive={responsive || undefined}
        role="toolbar"
        aria-orientation={orientation}
        x-class={[
          toolbar,
          orientation === 'vertical' && vertical,
          responsive && responsiveToolbar,
          className,
        ]}
        onKeyDown={handleKeyDown}
        {...rest}
      >
        {children}
      </div>
    </ToolbarProvider>
  );
}

export type { ToolbarProps };
