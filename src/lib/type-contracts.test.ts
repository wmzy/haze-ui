import type { LinariaClassName } from '@linaria/core';
import type { RowData, RowSelectionState } from '@tanstack/react-table';
import type { Control } from 'react-use-control';

import type {
  AccordionClassNames,
  AccordionProps,
  AlertProps,
  BackToTopProps,
  BadgeProps,
  BannerProps,
  ButtonProps,
  CheckboxProps,
  ChipProps,
  ComboboxProps,
  CopyButtonProps,
  DataTableFiltersState,
  DataTableProps,
  DialogClassNames,
  DialogProps,
  FileInputProps,
  FloatButtonProps,
  InputProps,
  MarkProps,
  MeterThreshold,
  NavLinkProps,
  NumberInputProps,
  ProgressProps,
  SelectClassNames,
  SelectProps,
  SparklineProps,
  SwitchProps,
  TabProps,
  TagProps,
  TabsClassNames,
  TabsProps,
  ToggleCoreProps,
  ToggleProps,
  ToolbarButtonProps,
  ToolbarToggleProps,
} from './index';

import { expectTypeOf } from 'vitest';

import { badgeSizes, badgeVariants } from './components/Badge';
import { buttonSizes, buttonVariants } from './components/Button';

describe('type contracts: ControlOrValue state props', () => {
  it('anchors boolean state props', () => {
    expectTypeOf<NonNullable<SwitchProps['checked']>>().toEqualTypeOf<Control<boolean> | boolean>();
    expectTypeOf<NonNullable<CheckboxProps['checked']>>().toEqualTypeOf<Control<boolean> | boolean>();
    expectTypeOf<NonNullable<DialogProps['open']>>().toEqualTypeOf<Control<boolean> | boolean>();
    expectTypeOf<NonNullable<ComboboxProps['open']>>().toEqualTypeOf<Control<boolean> | boolean>();
  });

  it('anchors string state props', () => {
    expectTypeOf<NonNullable<InputProps['value']>>().toEqualTypeOf<Control<string> | string>();
    expectTypeOf<NonNullable<TabsProps['value']>>().toEqualTypeOf<Control<string> | string>();
  });

  it('anchors collection state props', () => {
    expectTypeOf<NonNullable<AccordionProps['open']>>().toEqualTypeOf<Control<string[]> | string[]>();
    expectTypeOf<NonNullable<SelectProps['value']>>().toEqualTypeOf<
      Control<string | string[]> | string | string[]
    >();
    expectTypeOf<NonNullable<ComboboxProps['value']>>().toEqualTypeOf<
      Control<string | string[]> | string | string[]
    >();
  });

  it('anchors DataTable state props', () => {
    expectTypeOf<NonNullable<DataTableProps<RowData>['page']>>().toEqualTypeOf<Control<number> | number>();
    expectTypeOf<NonNullable<DataTableProps<RowData>['rowSelection']>>().toEqualTypeOf<
      Control<RowSelectionState> | RowSelectionState
    >();
    expectTypeOf<NonNullable<DataTableProps<RowData>['filters']>>().toEqualTypeOf<
      Control<DataTableFiltersState> | DataTableFiltersState
    >();
  });
});

describe('type contracts: native-prop Omit lists', () => {
  it('InputProps replaces the native input size with the design-system union', () => {
    expectTypeOf<NonNullable<InputProps['size']>>().toEqualTypeOf<'sm' | 'md' | 'lg'>();
  });

  it('SelectProps replaces the native select size', () => {
    expectTypeOf<NonNullable<SelectProps['size']>>().toEqualTypeOf<'sm' | 'md' | 'lg'>();
  });

  it('NumberInputProps drops native type and replaces size/value', () => {
    expectTypeOf<NumberInputProps>().not.toHaveProperty('type');
    expectTypeOf<NonNullable<NumberInputProps['size']>>().toEqualTypeOf<'sm' | 'md' | 'lg'>();
    expectTypeOf<NonNullable<NumberInputProps['value']>>().toEqualTypeOf<Control<number> | number>();
  });

  it('ButtonProps drops the native type attribute (the component owns type)', () => {
    expectTypeOf<ButtonProps>().not.toHaveProperty('type');
  });

  it('CheckboxProps drops the native type attribute', () => {
    expectTypeOf<CheckboxProps>().not.toHaveProperty('type');
  });

  it('FileInputProps drops the native type attribute (file semantics are fixed)', () => {
    expectTypeOf<FileInputProps>().not.toHaveProperty('type');
  });
});

describe('type contracts: as polymorphism', () => {
  it('anchors the full adopter list on the anchor surface', () => {
    expectTypeOf<ButtonProps<'a'>>().toHaveProperty('href');
    expectTypeOf<CopyButtonProps<'a'>>().toHaveProperty('href');
    expectTypeOf<FloatButtonProps<'a'>>().toHaveProperty('href');
    expectTypeOf<ToggleProps<'a'>>().toHaveProperty('href');
    expectTypeOf<ToggleCoreProps<'a'>>().toHaveProperty('href');
    expectTypeOf<TabProps<'a'>>().toHaveProperty('href');
    expectTypeOf<BackToTopProps<'a'>>().toHaveProperty('href');
    expectTypeOf<ToolbarButtonProps<'a'>>().toHaveProperty('href');
    expectTypeOf<ToolbarToggleProps<'a'>>().toHaveProperty('href');
    expectTypeOf<NavLinkProps>().toHaveProperty('href');
  });

  it('drops the wiring-owned type attribute on every button-rooted surface', () => {
    expectTypeOf<ButtonProps>().not.toHaveProperty('type');
    expectTypeOf<CopyButtonProps>().not.toHaveProperty('type');
    expectTypeOf<FloatButtonProps>().not.toHaveProperty('type');
    expectTypeOf<ToggleProps>().not.toHaveProperty('type');
    expectTypeOf<ToggleCoreProps>().not.toHaveProperty('type');
    expectTypeOf<TabProps>().not.toHaveProperty('type');
    expectTypeOf<BackToTopProps>().not.toHaveProperty('type');
    expectTypeOf<ToolbarButtonProps>().not.toHaveProperty('type');
    expectTypeOf<ToolbarToggleProps>().not.toHaveProperty('type');
  });
});

describe('type contracts: classNames slot shapes', () => {
  it('DialogClassNames', () => {
    expectTypeOf<DialogClassNames>().toEqualTypeOf<Partial<Record<'root' | 'header', string>>>();
  });

  it('SelectClassNames', () => {
    expectTypeOf<SelectClassNames>().toEqualTypeOf<
      Partial<Record<'trigger' | 'content' | 'option' | 'clearButton' | 'item' | 'searchInput', string>>
    >();
  });

  it('TabsClassNames', () => {
    expectTypeOf<TabsClassNames>().toEqualTypeOf<Partial<Record<'root' | 'list' | 'tab' | 'panel', string>>>();
  });

  it('AccordionClassNames', () => {
    expectTypeOf<AccordionClassNames>().toEqualTypeOf<
      Partial<Record<'accordion' | 'item' | 'summary' | 'content', string>>
    >();
  });
});

describe('type contracts: skin exports', () => {
  it('buttonVariants/buttonSizes keep exact keys with string values', () => {
    expectTypeOf<keyof typeof buttonVariants>().toEqualTypeOf<'solid' | 'outline' | 'ghost'>();
    expectTypeOf<(typeof buttonVariants)[keyof typeof buttonVariants]>().toEqualTypeOf<LinariaClassName>();
    expectTypeOf<keyof typeof buttonSizes>().toEqualTypeOf<'sm' | 'md' | 'lg'>();
    expectTypeOf<(typeof buttonSizes)[keyof typeof buttonSizes]>().toEqualTypeOf<LinariaClassName>();
  });

  it('badgeVariants/badgeSizes keep exact keys with string values', () => {
    expectTypeOf<keyof typeof badgeVariants>().toEqualTypeOf<'default' | 'primary' | 'success' | 'warning' | 'danger' | 'info'>();
    expectTypeOf<(typeof badgeVariants)[keyof typeof badgeVariants]>().toEqualTypeOf<LinariaClassName>();
    expectTypeOf<keyof typeof badgeSizes>().toEqualTypeOf<'sm' | 'md'>();
    expectTypeOf<(typeof badgeSizes)[keyof typeof badgeSizes]>().toEqualTypeOf<LinariaClassName>();
  });
});

describe('type contracts: display-family semantic color axis', () => {
  type SemanticColor = 'default' | 'primary' | 'success' | 'warning' | 'danger' | 'info';

  it('exposes the same color union across the display family', () => {
    expectTypeOf<TagProps['color']>().toEqualTypeOf<SemanticColor | undefined>();
    expectTypeOf<BadgeProps['color']>().toEqualTypeOf<SemanticColor | undefined>();
    expectTypeOf<ChipProps['color']>().toEqualTypeOf<SemanticColor | undefined>();
    expectTypeOf<AlertProps['color']>().toEqualTypeOf<SemanticColor | undefined>();
    expectTypeOf<BannerProps['color']>().toEqualTypeOf<SemanticColor | undefined>();
    expectTypeOf<ProgressProps['color']>().toEqualTypeOf<SemanticColor | undefined>();
    expectTypeOf<SparklineProps['color']>().toEqualTypeOf<SemanticColor | undefined>();
    expectTypeOf<MarkProps['color']>().toEqualTypeOf<SemanticColor | undefined>();
    expectTypeOf<NonNullable<MeterThreshold['color']>>().toEqualTypeOf<SemanticColor>();
  });

  it('keeps variant as the style axis only', () => {
    expectTypeOf<ChipProps['variant']>().toEqualTypeOf<'solid' | 'outline' | undefined>();
    expectTypeOf<ProgressProps['variant']>().toEqualTypeOf<'bar' | 'circle' | undefined>();
    expectTypeOf<SparklineProps['variant']>().toEqualTypeOf<'line' | 'area' | undefined>();
    expectTypeOf<TagProps>().not.toHaveProperty('variant');
    expectTypeOf<TagProps>().not.toHaveProperty('tone');
    expectTypeOf<BadgeProps>().not.toHaveProperty('variant');
    expectTypeOf<AlertProps>().not.toHaveProperty('variant');
    expectTypeOf<BannerProps>().not.toHaveProperty('variant');
    expectTypeOf<SparklineProps>().not.toHaveProperty('tone');
  });
});

describe('type contracts: no defaultXxx double API', () => {
  it('pure-props families declare no defaultXxx twin', () => {
    expectTypeOf<TabsProps>().not.toHaveProperty('defaultValue');
    expectTypeOf<ComboboxProps>().not.toHaveProperty('defaultValue');
    expectTypeOf<ComboboxProps>().not.toHaveProperty('defaultOpen');
    expectTypeOf<DialogProps>().not.toHaveProperty('defaultOpen');
    expectTypeOf<AccordionProps>().not.toHaveProperty('defaultOpen');
  });

  it('native-based fields keep defaultChecked/defaultValue as untouched React platform passthrough', () => {
    expectTypeOf<SwitchProps['defaultChecked']>().toEqualTypeOf<boolean | undefined>();
    expectTypeOf<SelectProps['defaultValue']>().toEqualTypeOf<
      string | number | readonly string[] | undefined
    >();
  });
});
