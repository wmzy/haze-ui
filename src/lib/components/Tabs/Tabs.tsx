import type { ReactNode, Ref } from 'react';
import type { ControlOrValue } from 'react-use-control';
import type { TabsClassNames, TabsVariant, TabsAddable } from './TabsContext';
import type { TabStatus } from './Tab';

import { css } from '@linaria/core';
import { useControl } from 'react-use-control';

import { warnItemsChildrenConflict } from '../../utils/warn-items-children';

import { TabsProvider } from './TabsContext';
import Tab from './Tab';
import TabList from './TabList';
import TabPanel from './TabPanel';
import { useActivatedTabs } from './tab-metas';

type TabData = {
  value: string;
  label: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
  closable?: boolean;
  status?: TabStatus;
  panel?: ReactNode;
};

type TabsProps = {
  value?: ControlOrValue<string>;
  variant?: TabsVariant;
  items?: TabData[];
  destroyInactiveTabPane?: boolean;
  lazy?: boolean;
  addable?: TabsAddable;
  classNames?: TabsClassNames;
  className?: string;
  ref?: Ref<HTMLDivElement>;
  children?: ReactNode;
};

const base = css`
  display: flex;
  flex-direction: column;
  font-family: var(--haze-font-sans);
`;

export default function Tabs({
  value: valueControl,
  variant = 'line',
  items,
  destroyInactiveTabPane = false,
  lazy = false,
  addable,
  classNames,
  className,
  ref,
  children,
}: TabsProps) {
  const [value, setValue] = useControl(valueControl, '');
  const activated = useActivatedTabs(value, lazy);

  const useItems = items !== undefined;
  if (useItems && children != null) {
    warnItemsChildrenConflict('Tabs');
  }

  const content = useItems ? (
    <>
      <TabList>
        {items.map((item) => (
          <Tab
            key={item.value}
            value={item.value}
            icon={item.icon}
            status={item.status}
            closable={item.closable}
            disabled={item.disabled}
          >
            {item.label}
          </Tab>
        ))}
      </TabList>
      {items.map((item) => (
        <TabPanel key={item.value} value={item.value}>
          {item.panel}
        </TabPanel>
      ))}
    </>
  ) : (
    children
  );

  return (
    <div ref={ref} data-slot='tabs' x-class={[base, className, classNames?.root]}>
      <TabsProvider
        value={{
          value,
          setValue,
          variant,
          destroyInactiveTabPane,
          lazy,
          activated,
          addable,
          classNames,
        }}
      >
        {content}
      </TabsProvider>
    </div>
  );
}

export type { TabsProps, TabData };
