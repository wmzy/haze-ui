import type { ComponentPropsWithoutRef, CSSProperties, ReactNode } from 'react';
import type { ControlOrValue } from 'react-use-control';

import { css } from '@linaria/core';
import { useEffect } from 'react';
import { useControl } from 'react-use-control';

import { useFocusScope } from '../../utils/focus-scope';
import { ResizableGroup, ResizableHandle, ResizablePanel } from '../Resizable';

type WorkbenchProps = {
  activityBar?: ReactNode;
  activityBarPosition?: ControlOrValue<'side' | 'top' | 'bottom'>;
  sidebar?: ReactNode;
  auxiliaryBar?: ReactNode;
  panel?: ReactNode;
  statusBar?: ReactNode;
  tabBar?: ReactNode;
  sidebarWidth?: ControlOrValue<number>;
  sidebarCollapsed?: ControlOrValue<boolean>;
  mobileSidebarOpen?: ControlOrValue<boolean>;
  auxiliaryBarWidth?: ControlOrValue<number>;
  auxiliaryBarCollapsed?: ControlOrValue<boolean>;
  panelHeight?: ControlOrValue<number>;
  panelCollapsed?: ControlOrValue<boolean>;
  panelMaximized?: ControlOrValue<boolean>;
  children: ReactNode;
} & Omit<ComponentPropsWithoutRef<'div'>, 'children'>;

const SIDEBAR_MIN = 160;
const SIDEBAR_MAX = 480;
const SIDEBAR_DEFAULT = 300;
const AUXILIARY_MIN = 180;
const AUXILIARY_MAX = 480;
const AUXILIARY_DEFAULT = 300;
const PANEL_MIN = 120;
const PANEL_MAX = 720;
const PANEL_DEFAULT = 240;

const workbench = css`
  position: relative;
  display: grid;
  width: 100%;
  grid-template-rows: minmax(0, 1fr) auto auto;
  grid-template-columns: minmax(0, 1fr);
  grid-template-areas:
    'body'
    'status'
    'tabs';
  container-type: inline-size;
  container-name: workbench;
  box-sizing: border-box;
  overflow: hidden;
`;

const body = css`
  grid-area: body;

  @container workbench (max-width: 768px) {
    flex-direction: column;

    & > [data-panel-id='main'] {
      flex: 1 1 0;
      min-height: 0;
    }
  }
`;

const activityBar = css`
  flex: 0 0 var(--haze-space-12);
  box-sizing: border-box;
  overflow: hidden;
  container-type: inline-size;
  container-name: rail-track;
`;

const activityBarDocked = css`
  flex: 0 0 auto;
  box-sizing: border-box;
  overflow: hidden;
  width: 100%;
  container-type: inline-size;
  container-name: rail-track;
`;

const activityBarDockedEnd = css`
  order: 1;
`;

const sidebarColumn = css`
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  min-height: 0;
`;

const regionFill = css`
  flex: 1 1 auto;
  min-height: 0;
  height: auto;
`;

const region = css`
  height: 100%;
  box-sizing: border-box;
  overflow: auto;
`;

const editor = css`
  flex: 1 1 0;
  min-height: 0;
  box-sizing: border-box;
  overflow: auto;
`;

const verticalFill = css`
  height: 100%;
`;

const statusBarRegion = css`
  grid-area: status;
  box-sizing: border-box;
  z-index: calc(var(--haze-z-overlay) + 10);
`;

const tabBarRegion = css`
  display: none;
  grid-area: tabs;
  box-sizing: border-box;

  @container workbench (max-width: 768px) {
    display: block;
    z-index: calc(var(--haze-z-overlay) + 10);
  }
`;

const scrim = css`
  display: none;
  box-sizing: border-box;

  @container workbench (max-width: 768px) {
    display: none;
    position: absolute;
    inset: 0;
    z-index: calc(var(--haze-z-overlay) - 10);
    background: var(--haze-color-scrim);

    &[data-open] {
      display: block;
    }
  }
`;

const sidenavOverlay = css`
  @container workbench (max-width: 768px) {
    position: absolute;
    inset-block: 0;
    inset-inline-start: 0;
    z-index: var(--haze-z-overlay);
    width: 100%;
    background: var(--haze-color-bg);
    box-shadow: var(--haze-shadow-lg);
    transform: translateX(-100%);
    visibility: hidden;
    transition:
      transform var(--haze-duration-normal) var(--haze-ease),
      visibility 0s linear var(--haze-duration-normal);

    &[data-open] {
      transform: none;
      visibility: visible;
      transition:
        transform var(--haze-duration-normal) var(--haze-ease),
        visibility 0s;
    }

    html[dir='rtl'] &:not([data-open]) {
      transform: translateX(100%);
    }
  }
`;

const auxOverlay = css`
  @container workbench (max-width: 768px) {
    position: absolute;
    inset-block: 0;
    inset-inline-end: 0;
    z-index: var(--haze-z-overlay);
    width: min(var(--haze-workbench-auxiliary-width, 300px), 85%);
    background: var(--haze-color-bg);
    box-shadow: var(--haze-shadow-lg);
    transition: transform var(--haze-duration-normal) var(--haze-ease);

    &[data-collapsed] {
      transform: translateX(100%);
      visibility: hidden;
      transition:
        transform var(--haze-duration-normal) var(--haze-ease),
        visibility 0s linear var(--haze-duration-normal);
    }

    html[dir='rtl'] &[data-collapsed] {
      transform: translateX(-100%);
    }
  }
`;

const mobileHidden = css`
  @container workbench (max-width: 768px) {
    display: none;
  }
`;

export default function Workbench({
  activityBar: activityBarSlot,
  activityBarPosition: activityBarPositionControl,
  sidebar: sidebarSlot,
  auxiliaryBar: auxiliaryBarSlot,
  panel: panelSlot,
  statusBar: statusBarSlot,
  tabBar: tabBarSlot,
  sidebarWidth: sidebarWidthControl,
  sidebarCollapsed: sidebarCollapsedProp,
  mobileSidebarOpen: mobileSidebarOpenControl,
  auxiliaryBarWidth: auxiliaryBarWidthControl,
  auxiliaryBarCollapsed: auxiliaryBarCollapsedProp,
  panelHeight: panelHeightControl,
  panelCollapsed: panelCollapsedProp,
  panelMaximized: panelMaximizedProp,
  className,
  style,
  children,
  ...rest
}: WorkbenchProps) {
  const [sidebarWidth, setSidebarWidth] = useControl(
    sidebarWidthControl,
    SIDEBAR_DEFAULT
  );
  const [auxiliaryBarWidth, setAuxiliaryBarWidth] = useControl(
    auxiliaryBarWidthControl,
    AUXILIARY_DEFAULT
  );
  const [panelHeight, setPanelHeight] = useControl(
    panelHeightControl,
    PANEL_DEFAULT
  );
  const [, , sidebarCollapsedCtrl] = useControl(sidebarCollapsedProp, false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useControl(
    mobileSidebarOpenControl,
    false
  );
  useEffect(() => {
    if (!mobileSidebarOpen) {
      return undefined;
    }
    const onKeydown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileSidebarOpen(false);
      }
    };
    document.addEventListener('keydown', onKeydown);
    return () => document.removeEventListener('keydown', onKeydown);
  }, [mobileSidebarOpen, setMobileSidebarOpen]);
  const setSidebarScope = useFocusScope({
    enabled: mobileSidebarOpen,
    trapped: false,
  });
  const [activityBarPosition] = useControl<
    'side' | 'top' | 'bottom'
  >(activityBarPositionControl, 'side');
  const [
    auxiliaryBarCollapsed,
    setAuxiliaryBarCollapsed,
    auxiliaryBarCollapsedCtrl,
  ] = useControl(auxiliaryBarCollapsedProp, false);
  const [, , panelCollapsedCtrl] = useControl(panelCollapsedProp, false);
  const [panelMaximized] = useControl(panelMaximizedProp, false);

  const commitHorizontal = (sizes: Record<string, number>): void => {
    const nextSidebar = sizes.sidebar;
    if (nextSidebar !== undefined && nextSidebar > 0) {
      setSidebarWidth(nextSidebar);
    }
    const nextAuxiliary = sizes.auxiliary;
    if (nextAuxiliary !== undefined && nextAuxiliary > 0) {
      setAuxiliaryBarWidth(nextAuxiliary);
    }
  };

  const commitVertical = (sizes: Record<string, number>): void => {
    const nextPanel = sizes.panel;
    if (nextPanel !== undefined && nextPanel > 0) {
      setPanelHeight(nextPanel);
    }
  };

  return (
    <div
      data-slot="workbench"
      data-panel-maximized={panelMaximized || undefined}
      x-class={[workbench, className]}
      style={{ height: '100dvh', ...style }}
      {...rest}
    >
      <ResizableGroup
        direction="horizontal"
        className={body}
        onResizeCommit={commitHorizontal}
      >
        {activityBarSlot != null && activityBarPosition === 'side' && (
          <div data-slot="workbench-activity-bar" x-class={[activityBar]}>
            {activityBarSlot}
          </div>
        )}
        {sidebarSlot != null && (
          <ResizablePanel
            id="sidebar"
            defaultSize={sidebarWidth}
            minSize={SIDEBAR_MIN}
            maxSize={SIDEBAR_MAX}
            collapsible
            collapsed={sidebarCollapsedCtrl}
            className={
              activityBarPosition === 'side'
                ? sidenavOverlay
                : `${sidenavOverlay} ${sidebarColumn}`
            }
            data-open={mobileSidebarOpen || undefined}
            style={
              {
                '--haze-workbench-sidebar-width': `${sidebarWidth}px`,
              } as CSSProperties
            }
          >
            {activityBarSlot != null && activityBarPosition !== 'side' && (
              <div
                data-slot="workbench-activity-bar"
                x-class={[
                  activityBarDocked,
                  activityBarPosition === 'bottom' && activityBarDockedEnd,
                ]}
              >
                {activityBarSlot}
              </div>
            )}
            <div
              ref={setSidebarScope}
              data-slot="workbench-sidebar"
              x-class={[region, activityBarPosition !== 'side' && regionFill]}
            >
              {sidebarSlot}
            </div>
          </ResizablePanel>
        )}
        {sidebarSlot != null && <ResizableHandle className={mobileHidden} />}
        <ResizablePanel id="main">
          <ResizableGroup
            direction="vertical"
            className={verticalFill}
            onResizeCommit={commitVertical}
          >
            {!panelMaximized && (
              <main data-slot="workbench-main" x-class={[editor]}>
                {children}
              </main>
            )}
            {panelSlot != null && !panelMaximized && (
              <ResizableHandle className={mobileHidden} />
            )}
            {panelSlot != null && (
              <ResizablePanel
                id="panel"
                defaultSize={panelMaximized ? undefined : panelHeight}
                minSize={PANEL_MIN}
                maxSize={PANEL_MAX}
                collapsible={!panelMaximized}
                collapsed={panelCollapsedCtrl}
                className={mobileHidden}
              >
                <div data-slot="workbench-panel" x-class={[region]}>
                  {panelSlot}
                </div>
              </ResizablePanel>
            )}
          </ResizableGroup>
        </ResizablePanel>
        {auxiliaryBarSlot != null && <ResizableHandle className={mobileHidden} />}
        {auxiliaryBarSlot != null && (
          <ResizablePanel
            id="auxiliary"
            defaultSize={auxiliaryBarWidth}
            minSize={AUXILIARY_MIN}
            maxSize={AUXILIARY_MAX}
            collapsible
            collapsed={auxiliaryBarCollapsedCtrl}
            className={auxOverlay}
            style={
              {
                '--haze-workbench-auxiliary-width': `${auxiliaryBarWidth}px`,
              } as CSSProperties
            }
          >
            <div data-slot="workbench-auxiliary-bar" x-class={[region]}>
              {auxiliaryBarSlot}
            </div>
          </ResizablePanel>
        )}
      </ResizableGroup>
      {statusBarSlot != null && (
        <div data-slot="workbench-status-bar" x-class={[statusBarRegion]}>
          {statusBarSlot}
        </div>
      )}
      {tabBarSlot != null && (
        <div data-slot="workbench-tab-bar" x-class={[tabBarRegion]}>
          {tabBarSlot}
        </div>
      )}
      {auxiliaryBarSlot != null && !auxiliaryBarCollapsed && (
        <div
          data-slot="workbench-scrim"
          aria-hidden="true"
          x-class={[scrim]}
          data-open
          onClick={() => setAuxiliaryBarCollapsed(true)}
        />
      )}
    </div>
  );
}

export type { WorkbenchProps };
