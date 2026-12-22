import type { ComponentPropsWithoutRef, CSSProperties, ReactNode } from 'react';
import type { ControlOrValue } from 'react-use-control';

import { css } from '@linaria/core';
import { useControl } from 'react-use-control';

type AppShellProps = {
  header?: ReactNode;
  sidebar?: ReactNode;
  footer?: ReactNode;
  sidebarCollapsed?: ControlOrValue<boolean>;
  sidebarWidth?: string;
  children: ReactNode;
} & Omit<ComponentPropsWithoutRef<'div'>, 'children'>;

const SIDEBAR_WIDTH = 'calc(var(--haze-space-16) * 4)';

const MOBILE_BREAKPOINT = 768;

const shell = css`
  position: relative;
  display: grid;
  grid-template-rows: auto minmax(0, 1fr) auto;
  grid-template-columns: minmax(0, 1fr);
  grid-template-areas:
    'header'
    'content'
    'footer';
  box-sizing: border-box;
  min-height: 100vh;
  min-height: 100dvh;
`;

const withSidebar = css`
  grid-template-columns: auto minmax(0, 1fr);
  grid-template-areas:
    'header header'
    'sidebar content'
    'footer footer';

  @media (max-width: ${MOBILE_BREAKPOINT}px) {
    grid-template-columns: minmax(0, 1fr);
    grid-template-areas:
      'header'
      'content'
      'footer';
  }
`;

const header = css`
  grid-area: header;
  position: sticky;
  top: 0;
  z-index: var(--haze-z-local-1);
  display: flex;
  align-items: center;
  gap: var(--haze-space-3);
  padding: var(--haze-space-3) var(--haze-space-4);
  background: var(--haze-color-bg);
  border-block-end: 1px solid var(--haze-color-border);
`;

const sidebar = css`
  grid-area: sidebar;
  box-sizing: border-box;
  width: var(--haze-appshell-sidebar-width, ${SIDEBAR_WIDTH});
  min-height: 0;
  overflow: hidden;
  background: var(--haze-color-bg-subtle);

  &[data-state='collapsed'] {
    width: var(--haze-appshell-sidebar-width-collapsed, var(--haze-space-16));
  }

  transition:
    width var(--haze-duration-normal) var(--haze-ease),
    transform var(--haze-duration-normal) var(--haze-ease);

  @media (max-width: ${MOBILE_BREAKPOINT}px) {
    position: absolute;
    inset-block: 0;
    inset-inline-start: 0;
    z-index: var(--haze-z-local-2);
    box-shadow: var(--haze-shadow-lg);

    &[data-state='collapsed'] {
      width: var(--haze-appshell-sidebar-width, ${SIDEBAR_WIDTH});
      transform: translateX(-100%);
    }
  }
`;

const content = css`
  grid-area: content;
  min-width: 0;
`;

const footer = css`
  grid-area: footer;
  padding: var(--haze-space-3) var(--haze-space-4);
  background: var(--haze-color-bg);
  border-block-start: 1px solid var(--haze-color-border);
`;

export default function AppShell({
  header: headerSlot,
  sidebar: sidebarSlot,
  footer: footerSlot,
  sidebarCollapsed: collapsedControl,
  sidebarWidth = SIDEBAR_WIDTH,
  className,
  style,
  children,
  ...rest
}: AppShellProps) {
  const [collapsed] = useControl(collapsedControl, false);

  return (
    <div
      data-slot="app-shell"
      x-class={[shell, sidebarSlot != null && withSidebar, className]}
      style={{ '--haze-appshell-sidebar-width': sidebarWidth, ...style } as CSSProperties}
      {...rest}
    >
      {headerSlot != null && <header data-slot="header" x-class={header}>{headerSlot}</header>}
      {sidebarSlot != null && (
        <aside
          data-slot="aside"
          x-class={sidebar}
          data-state={collapsed ? 'collapsed' : 'expanded'}
        >
          {sidebarSlot}
        </aside>
      )}
      <main data-slot="main" x-class={content}>{children}</main>
      {footerSlot != null && <footer data-slot="footer" x-class={footer}>{footerSlot}</footer>}
    </div>
  );
}

export type { AppShellProps };
