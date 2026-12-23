import type { ReactNode } from 'react';

import { Activity } from 'react';
import { css } from '@linaria/core';

import { useTabsContext } from './TabsContext';

type TabPanelProps = {
  value: string;
  className?: string;
  children: ReactNode;
};

const base = css`
  padding: var(--haze-space-4) 0;
`;

const hidden = css`
  display: none;
`;

export default function TabPanel({
  value,
  className,
  children,
}: TabPanelProps) {
  const {
    value: current,
    destroyInactiveTabPane,
    lazy,
    viewTransition,
    activated,
    classNames,
  } = useTabsContext();
  const isActive = current === value;

  if (!isActive && lazy && !activated.has(value)) return null;

  if (!isActive && destroyInactiveTabPane) return null;

  return (
    <Activity mode={isActive ? 'visible' : 'hidden'} name={`tabpanel:${value}`}>
      <div
        data-slot='tab-panel'
        role='tabpanel'
        id={`tabpanel-${value}`}
        x-class={[base, !isActive && hidden, className, classNames?.panel]}
        style={
          isActive && viewTransition
            ? { viewTransitionName: 'haze-tab-panel' }
            : undefined
        }
      >
        {children}
      </div>
    </Activity>
  );
}

export type { TabPanelProps };
