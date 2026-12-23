import type {Dispatch, SetStateAction} from 'react';

import {createContext, useContext} from 'react';

export type TabsVariant = 'line' | 'card' | 'pill';

export type TabsAddable = {
  onAdd?: () => void;
  addLabel?: string;
};

export type TabsClassNames = {
  root?: string;
  list?: string;
  tab?: string;
  panel?: string;
};

type TabsContextValue = {
  value: string;
  setValue: Dispatch<SetStateAction<string>>;
  variant: TabsVariant;
  destroyInactiveTabPane: boolean;
  lazy: boolean;
  viewTransition: boolean;
  activated: ReadonlySet<string>;
  addable: TabsAddable | undefined;
  classNames: TabsClassNames | undefined;
};

const TabsContext = createContext<TabsContextValue | undefined>(undefined);

export const TabsProvider = TabsContext.Provider;

export function useTabsContext() {
  const ctx = useContext(TabsContext);
  if (!ctx) throw new Error('Tabs compound components must be used within <Tabs>');
  return ctx;
}
