import type {
  ComponentPropsWithoutRef,
  Dispatch,
  MouseEvent,
  ReactNode,
  Ref,
  SetStateAction,
} from 'react';
import type { ControlOrValue } from 'react-use-control';

import { css } from '@linaria/core';
import { createContext, useContext, useId } from 'react';
import { useControl } from 'react-use-control';

import { useStrings } from '../LocaleProvider';
import { Tooltip } from '../Tooltip';
import { focusRingVisible } from '../../utils/focus-ring';
import {
  handlePlaceholderHrefNavigate,
  resolveNavAriaCurrent,
  resolveNavCurrent,
} from '../../utils/nav-link';
import { navItemActive, navItemBase, navItemIcon } from '../../utils/nav-item-skin';
import { quietIconButton } from '../../utils/quiet-button-skin';

type SidebarContextValue = {
  collapsed: boolean;
  setCollapsed: Dispatch<SetStateAction<boolean>>;
  navId: string;
};

const SidebarContext = createContext<SidebarContextValue | undefined>(undefined);

function useSidebarContext() {
  const ctx = useContext(SidebarContext);
  if (!ctx) throw new Error('Sidebar compound components must be used within <Sidebar>');
  return ctx;
}


type SidebarProps = {
  collapsed?: ControlOrValue<boolean>;
  defaultCollapsed?: boolean;
  children: ReactNode;
  className?: string;
} & Omit<ComponentPropsWithoutRef<'aside'>, 'children'>;

const sidebar = css`
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  width: var(--haze-sidebar-width, 16rem);
  height: 100%;
  background: var(--haze-color-bg);
  color: var(--haze-color-text);
  border-inline-end: 1px solid var(--haze-color-border);
  font-family: var(--haze-font-sans);
  overflow: hidden;
  transition: width var(--haze-duration-normal) var(--haze-ease);

  &[data-state='collapsed'] {
    width: var(--haze-sidebar-width-collapsed, 3.5rem);
  }
`;

const nav = css`
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: var(--haze-space-4);
  padding: var(--haze-space-3);
  overflow-y: auto;
  overflow-x: hidden;
`;

export default function Sidebar({
  collapsed: collapsedControl,
  defaultCollapsed = false,
  className,
  children,
  ...rest
}: SidebarProps) {
  const [collapsed, setCollapsed] = useControl(collapsedControl, defaultCollapsed);
  const navId = useId();

  return (
    <SidebarContext.Provider value={{ collapsed, setCollapsed, navId }}>
      <aside
        data-slot="sidebar"
        x-class={[sidebar, className]}
        data-state={collapsed ? 'collapsed' : 'expanded'}
        {...rest}
      >
        <nav data-slot="viewport" id={navId} x-class={nav}>
          {children}
        </nav>
      </aside>
    </SidebarContext.Provider>
  );
}


type SidebarGroupProps = {
  title?: ReactNode;
  children: ReactNode;
  className?: string;
} & Omit<ComponentPropsWithoutRef<'div'>, 'children' | 'title'>;

const group = css`
  display: flex;
  flex-direction: column;
  gap: var(--haze-space-1);
`;

const groupTitle = css`
  padding: var(--haze-space-2);
  font-size: var(--haze-text-xs);
  font-weight: var(--haze-weight-medium);
  color: var(--haze-color-text-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

export function SidebarGroup({ title, className, children, ...rest }: SidebarGroupProps) {
  const { collapsed } = useSidebarContext();

  return (
    <div data-slot="group" x-class={[group, className]} {...rest}>
      {title && !collapsed && <div data-slot="group-label" x-class={groupTitle}>{title}</div>}
      {children}
    </div>
  );
}


type SidebarItemProps = {
  icon?: ReactNode;
  active?: boolean;
  children: ReactNode;
  onClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
  className?: string;
  ref?: Ref<HTMLAnchorElement>;
} & Omit<ComponentPropsWithoutRef<'a'>, 'children' | 'onClick' | 'className'>;

const item = css`
  gap: var(--haze-space-3);
  min-width: 0;
  padding: var(--haze-space-2);
  border-radius: var(--haze-radius-md);
  font-size: var(--haze-text-sm);
  text-decoration: none;
  white-space: nowrap;

  &[data-slot='item'] {
    display: flex;
    justify-content: flex-start;
  }


  [data-state='collapsed'] & {
    flex: 1;
    justify-content: center;
    padding-inline: 0;
  }
`;

const itemActive = css`
  --haze-nav-item-active-color: var(--haze-color-primary);
  --haze-nav-item-active-hover-bg: var(--haze-color-primary-subtle);
  font-weight: var(--haze-weight-medium);

  &[data-slot='item'] {
    background: var(--haze-color-primary-subtle);
  }
`;

const itemIconShrink = css`
  flex-shrink: 0;
`;

const itemLabel = css`
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;

  [data-state='collapsed'] & {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    border: 0;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
`;

export function SidebarItem({
  icon,
  active,
  href = '#',
  onClick,
  className,
  children,
  'aria-current': ariaCurrent,
  ref,
  ...rest
}: SidebarItemProps) {
  const { collapsed } = useSidebarContext();
  const isActive = resolveNavCurrent(active, ariaCurrent);

  const anchor = (
    <a
      ref={ref}
      data-slot="item"
      x-class={[
        navItemBase,
        item,
        focusRingVisible,
        isActive && navItemActive,
        isActive && itemActive,
        className,
      ]}
      href={href}
      aria-current={resolveNavAriaCurrent(isActive, ariaCurrent)}
      onClick={handlePlaceholderHrefNavigate(href, onClick)}
      {...rest}
    >
      {icon && (
        <span data-slot="icon" x-class={[navItemIcon, itemIconShrink]} aria-hidden="true">
          {icon}
        </span>
      )}
      <span data-slot="label" x-class={itemLabel}>{children}</span>
    </a>
  );

  if (!collapsed) return anchor;

  return (
    <Tooltip content={children} position="right">
      {anchor}
    </Tooltip>
  );
}


type SidebarFooterProps = {
  children: ReactNode;
  className?: string;
} & Omit<ComponentPropsWithoutRef<'div'>, 'children'>;

const footer = css`
  display: flex;
  flex-direction: column;
  gap: var(--haze-space-1);
  padding: var(--haze-space-3);
  border-block-start: 1px solid var(--haze-color-border);
`;

export function SidebarFooter({ className, children, ...rest }: SidebarFooterProps) {
  return (
    <div data-slot="footer" x-class={[footer, className]} {...rest}>
      {children}
    </div>
  );
}


type SidebarToggleProps = {
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  className?: string;
} & Omit<ComponentPropsWithoutRef<'button'>, 'type' | 'onClick' | 'className'>;

const toggle = css`
  align-self: flex-end;
  width: var(--haze-space-8);
  height: var(--haze-space-8);
  border-radius: var(--haze-radius-md);
`;

const toggleIcon = css`
  width: 16px;
  height: 16px;
  transition: transform var(--haze-duration-fast) var(--haze-ease);

  [data-state='collapsed'] & {
    transform: rotate(180deg);
  }
`;

const ChevronTowardsStart = () => (
  <svg
    data-slot="icon"
    x-class={toggleIcon}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M15 18l-6-6 6-6" />
  </svg>
);

export function SidebarToggle({ onClick, className, ...rest }: SidebarToggleProps) {
  const { collapsed, setCollapsed, navId } = useSidebarContext();
  const strings = useStrings('sidebar');

  return (
    <button
      type="button"
      data-slot="toggle-button"
      x-class={[quietIconButton, toggle, className]}
      aria-label={collapsed ? strings.expand : strings.collapse}
      aria-expanded={!collapsed}
      aria-controls={navId}
      onClick={(event) => {
        setCollapsed((prev) => !prev);
        onClick?.(event);
      }}
      {...rest}
    >
      <ChevronTowardsStart />
    </button>
  );
}

export type {
  SidebarProps,
  SidebarGroupProps,
  SidebarItemProps,
  SidebarFooterProps,
  SidebarToggleProps,
};
