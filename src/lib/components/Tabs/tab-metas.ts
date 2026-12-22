import type { ReactNode } from 'react';

import type { TabProps, TabStatus } from './Tab';

import { useEffect, useState } from 'react';

import { walkChildren } from '../../utils/walk-children';

import Tab from './Tab';

export type TabMeta = {
  value: string;
  label: ReactNode;
  icon?: ReactNode;
  status?: TabStatus;
  disabled?: boolean;
};

export function useActivatedTabs(
  activeValue: string,
  enabled: boolean
): ReadonlySet<string> {
  const [activated, setActivated] = useState<ReadonlySet<string>>(
    () => new Set([activeValue])
  );
  useEffect(() => {
    if (!enabled) return;
    setActivated((prev) =>
      prev.has(activeValue) ? prev : new Set(prev).add(activeValue)
    );
  }, [activeValue, enabled]);
  return activated;
}

export function collectTabMetas(children: ReactNode): TabMeta[] {
  const metas: TabMeta[] = [];
  void walkChildren(
    children,
    (element) => {
      if (element.type !== Tab) return;
      const { value, icon, status, disabled, children: label } =
        element.props as TabProps;
      metas.push({ value, icon, status, disabled, label });
    },
    { flattenFragments: true }
  );
  return metas;
}
