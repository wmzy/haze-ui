import type { ComponentType, Key, ReactNode } from 'react';
import type { ControlOrValue } from 'react-use-control';

import { Fragment } from 'react';

export type MenuDataItem =
  | {
      type: 'item';
      label: ReactNode;
      onSelect?: () => void;
      disabled?: boolean;
      danger?: boolean;
      icon?: ReactNode;
      kbdLabel?: ReactNode;
      key?: Key;
    }
  | {
      type: 'checkbox';
      label: ReactNode;
      checked?: ControlOrValue<boolean>;
      onCheckedChange?: (checked: boolean) => void;
      disabled?: boolean;
      danger?: boolean;
      icon?: ReactNode;
      kbdLabel?: ReactNode;
      key?: Key;
    }
  | {
      type: 'radio';
      value: string;
      label: ReactNode;
      disabled?: boolean;
      danger?: boolean;
      icon?: ReactNode;
      kbdLabel?: ReactNode;
      key?: Key;
    }
  | {
      type: 'group';
      label?: ReactNode;
      value?: ControlOrValue<string>;
      onValueChange?: (value: string) => void;
      children: MenuDataItem[];
      key?: Key;
    }
  | { type: 'divider'; key?: Key }
  | {
      type: 'sub';
      label: ReactNode;
      children: MenuDataItem[];
      disabled?: boolean;
      key?: Key;
    };

type MenuDataFamily = {
  Item: ComponentType<{
    children: ReactNode;
    onSelect?: () => void;
    disabled?: boolean;
    danger?: boolean;
    icon?: ReactNode;
    kbdLabel?: ReactNode;
    className?: string;
  }>;
  CheckboxItem: ComponentType<{
    children: ReactNode;
    checked?: ControlOrValue<boolean>;
    onCheckedChange?: (checked: boolean) => void;
    disabled?: boolean;
    danger?: boolean;
    icon?: ReactNode;
    kbdLabel?: ReactNode;
    className?: string;
  }>;
  RadioGroup: ComponentType<{
    children: ReactNode;
    value?: ControlOrValue<string>;
    onValueChange?: (value: string) => void;
    label?: ReactNode;
    className?: string;
  }>;
  RadioItem: ComponentType<{
    children: ReactNode;
    value: string;
    disabled?: boolean;
    danger?: boolean;
    icon?: ReactNode;
    kbdLabel?: ReactNode;
    className?: string;
  }>;
  Group: ComponentType<{
    label: ReactNode;
    children: ReactNode;
    className?: string;
  }>;
  Divider: ComponentType<{ className?: string }>;
  Sub: ComponentType<{ children: ReactNode; className?: string }>;
  SubTrigger: ComponentType<{
    children: ReactNode;
    disabled?: boolean;
    className?: string;
  }>;
  SubContent: ComponentType<{ children: ReactNode; className?: string }>;
};

export function renderMenuDataItems(
  items: MenuDataItem[],
  family: MenuDataFamily
): ReactNode {
  return items.map((item, index) => {
    const key = item.key ?? index;
    switch (item.type) {
      case 'divider':
        return <family.Divider key={key} />;
      case 'item':
        return (
          <family.Item
            key={key}
            onSelect={item.onSelect}
            disabled={item.disabled}
            danger={item.danger}
            icon={item.icon}
            kbdLabel={item.kbdLabel}
          >
            {item.label}
          </family.Item>
        );
      case 'checkbox':
        return (
          <family.CheckboxItem
            key={key}
            checked={item.checked}
            onCheckedChange={item.onCheckedChange}
            disabled={item.disabled}
            danger={item.danger}
            icon={item.icon}
            kbdLabel={item.kbdLabel}
          >
            {item.label}
          </family.CheckboxItem>
        );
      case 'radio':
        return (
          <family.RadioItem
            key={key}
            value={item.value}
            disabled={item.disabled}
            danger={item.danger}
            icon={item.icon}
            kbdLabel={item.kbdLabel}
          >
            {item.label}
          </family.RadioItem>
        );
      case 'group': {
        const content =
          item.value !== undefined ? (
            <family.RadioGroup
              value={item.value}
              onValueChange={item.onValueChange}
              label={item.label}
            >
              {renderMenuDataItems(item.children, family)}
            </family.RadioGroup>
          ) : item.label !== undefined ? (
            <family.Group label={item.label}>
              {renderMenuDataItems(item.children, family)}
            </family.Group>
          ) : (
            renderMenuDataItems(item.children, family)
          );
        return <Fragment key={key}>{content}</Fragment>;
      }
      case 'sub':
        return (
          <family.Sub key={key}>
            <family.SubTrigger disabled={item.disabled}>
              {item.label}
            </family.SubTrigger>
            <family.SubContent>
              {renderMenuDataItems(item.children, family)}
            </family.SubContent>
          </family.Sub>
        );
    }
  });
}
