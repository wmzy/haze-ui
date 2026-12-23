import type { DialogClassNames } from '../Dialog/Dialog';
import type { DrawerClassNames } from '../Drawer/Drawer';
import type { SelectClassNames } from '../Select/Select';
import type { ComboboxClassNames } from '../Combobox/Combobox';
import type { TagGroupClassNames } from '../TagGroup/TagGroup';
import type { MenuClassNames } from '../Menu/MenuContext';
import type { NotificationCenterClassNames } from '../NotificationCenter/NotificationCenter';
import type { ToastPlacement } from '../Toast/ToastContainer';
import type { CalendarPickerMode } from '../Calendar/Calendar';
import type { HazeDateAdapter } from '../../dates/adapter';
import type { TimePickerFormat } from '../../utils/time-math';

import { createContext } from 'react';

type ComponentDefaultsSections = {
  Button: {
    size?: 'sm' | 'md' | 'lg';
  };
  ButtonLink: {
    size?: 'sm' | 'md' | 'lg';
  };
  Toast: {
    duration?: number;
    placement?: ToastPlacement;
    maxCount?: number;
  };
  Tooltip: {
    delay?: number;
  };
  HoverCard: {
    openDelay?: number;
    closeDelay?: number;
  };
  Dialog: { classNames?: DialogClassNames };
  Drawer: { classNames?: DrawerClassNames };
  Select: { classNames?: SelectClassNames };
  Combobox: { classNames?: ComboboxClassNames };
  TagGroup: { classNames?: TagGroupClassNames };
  Input: {
    size?: 'sm' | 'md' | 'lg';
  };
  Textarea: {
    size?: 'sm' | 'md' | 'lg';
  };
  NumberInput: {
    size?: 'sm' | 'md' | 'lg';
    step?: number;
  };
  Datepicker: {
    picker?: CalendarPickerMode;
    weekStartsOn?: 0 | 1;
    adapter?: HazeDateAdapter;
  };
  TimePicker: {
    format?: TimePickerFormat;
    use12Hours?: boolean;
  };
  Menu: { classNames?: MenuClassNames };
  NotificationCenter: { classNames?: NotificationCenterClassNames };
  Pagination: {
    size?: 'sm' | 'md' | 'lg';
  };
  Table: {
    striped?: boolean;
    bordered?: boolean;
  };
};

type HazeConfig = {
  [Section in keyof ComponentDefaultsSections]?: ComponentDefaultsSections[Section];
};

type HazeDensity = 'normal' | 'compact';

type ConfigContextValue = {
  defaults: HazeConfig;
  density: HazeDensity;
};

const ConfigContext = createContext<ConfigContextValue | undefined>(undefined);

function mergeConfig(
  outer: HazeConfig | undefined,
  inner: HazeConfig | undefined
): HazeConfig {
  if (outer === undefined) return inner ?? {};
  if (inner === undefined) return outer;
  const sectionKeys = [
    ...new Set([
      ...(Object.keys(outer) as (keyof HazeConfig)[]),
      ...(Object.keys(inner) as (keyof HazeConfig)[]),
    ]),
  ];
  return Object.fromEntries(
    sectionKeys.map((key) => [
      key,
      { ...(outer[key] ?? {}), ...(inner[key] ?? {}) },
    ])
  );
}

export { ConfigContext, mergeConfig };
export type { HazeConfig, HazeDensity, ConfigContextValue, ComponentDefaultsSections };
