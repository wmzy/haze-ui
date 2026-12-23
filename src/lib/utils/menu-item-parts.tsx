/* eslint-disable react-hooks/refs -- submenu trigger forwards the context's trigger ref and floating handlers to the rendered button; .current is never read during render. */
import type { ComponentPropsWithRef, ElementType, ReactNode } from 'react';
import type { ControlOrValue } from 'react-use-control';

import { useId } from 'react';
import { useControl } from 'react-use-control';

import {
  menuChevron,
  menuGroup,
  menuGroupLabel,
  menuItemBase,
  menuItemDanger,
  menuItemIcon,
  menuItemIndicator,
  menuItemKbd,
  menuItemStates,
  menuPopupItem,
} from './menu-skins';
import { useMenuRadioGroup, MenuRadioGroupProvider } from './menuRadio';
import { useSubmenuContext } from './submenu';


const checkGlyph = (
  <svg width='1em' height='1em' viewBox='0 0 16 16' fill='none'>
    <path
      d='M3.5 8.5 6.5 11.5 12.5 4.5'
      stroke='currentColor'
      strokeWidth='2'
      strokeLinecap='round'
      strokeLinejoin='round'
    />
  </svg>
);

const dotGlyph = (
  <svg width='1em' height='1em' viewBox='0 0 16 16' fill='none'>
    <circle cx='8' cy='8' r='3.5' fill='currentColor' />
  </svg>
);

type MenuItemShellOwnProps = {
  skin: 'menu' | 'popup';
  itemRole: 'menuitem' | 'menuitemcheckbox' | 'menuitemradio';
  itemSlot: string;
  familyClass?: string;
  ariaChecked?: boolean;
  indicator?: 'check' | 'dot';
  indicatorShown?: boolean;
  disabled?: boolean;
  danger?: boolean;
  icon?: ReactNode;
  kbdLabel?: ReactNode;
  className?: string;
  children: ReactNode;
};

type MenuItemShellProps<T extends ElementType = 'button'> = MenuItemShellOwnProps & {
  as?: T;
} & Omit<ComponentPropsWithRef<T>, keyof MenuItemShellOwnProps | 'as'>;

export type { MenuItemShellOwnProps, MenuItemShellProps };

function MenuItemShell<T extends ElementType = 'button'>({
  skin,
  itemRole,
  itemSlot,
  familyClass,
  ariaChecked,
  indicator,
  indicatorShown = false,
  disabled = false,
  danger = false,
  icon,
  kbdLabel,
  className,
  children,
  as,
  ...rest
}: MenuItemShellProps<T>) {
  const Tag = as ?? 'button';
  const isNativeButton = as === undefined || as === 'button';
  return (
    <Tag
      {...(isNativeButton ? { type: 'button' as const } : {})}
      role={itemRole}
      data-slot={itemSlot}
      tabIndex={-1}
      aria-checked={ariaChecked}
      x-class={[
        menuItemBase,
        skin === 'menu' ? menuItemStates : menuPopupItem,
        danger && menuItemDanger,
        familyClass,
        className,
      ]}
      {...(isNativeButton
        ? { disabled }
        : { 'aria-disabled': disabled || undefined })}
      {...rest}
    >
      {indicator !== undefined && (
        <span data-slot='indicator' x-class={menuItemIndicator} aria-hidden='true'>
          {indicatorShown && (indicator === 'check' ? checkGlyph : dotGlyph)}
        </span>
      )}
      {icon !== undefined && <span data-slot='icon' x-class={menuItemIcon}>{icon}</span>}
      {children}
      {kbdLabel !== undefined && (
        <span data-slot='kbd' x-class={menuItemKbd} aria-hidden='true'>{kbdLabel}</span>
      )}
    </Tag>
  );
}


type MenuFamilyItemProps = {
  skin: 'menu' | 'popup';
  familyClass?: string;
};

type MenuItemChromeProps = {
  disabled?: boolean;
  danger?: boolean;
  icon?: ReactNode;
  kbdLabel?: ReactNode;
  className?: string;
  children: ReactNode;
};

type MenuItemImplOwnProps = MenuFamilyItemProps & {
  onClick?: () => void;
} & MenuItemChromeProps;

type MenuItemImplProps<T extends ElementType = 'button'> = MenuItemImplOwnProps & {
  as?: T;
} & Omit<ComponentPropsWithRef<T>, keyof MenuItemImplOwnProps | 'as'>;

export type {
  MenuItemChromeProps,
  MenuItemImplOwnProps,
  MenuItemImplProps,
};

export function MenuItemImpl<T extends ElementType = 'button'>({
  skin,
  familyClass,
  onClick,
  disabled = false,
  danger = false,
  icon,
  kbdLabel,
  className,
  children,
  as,
  ...rest
}: MenuItemImplProps<T>) {
  return (
    <MenuItemShell<T>
      as={as}
      skin={skin}
      itemRole='menuitem'
      itemSlot='menu-item'
      familyClass={familyClass}
      disabled={disabled}
      danger={danger}
      icon={icon}
      kbdLabel={kbdLabel}
      className={className}
      onClick={onClick}
      {...(rest as Omit<ComponentPropsWithRef<T>, keyof MenuItemShellOwnProps | 'as'>)}
    >
      {children}
    </MenuItemShell>
  );
}

type MenuCheckboxItemStateProps = {
  checked?: ControlOrValue<boolean>;
  onCheckedChange?: (checked: boolean) => void;
};

type MenuCheckboxItemImplProps = MenuFamilyItemProps &
  MenuCheckboxItemStateProps &
  MenuItemChromeProps;

export function MenuCheckboxItemImpl({
  skin,
  familyClass,
  checked: checkedControl,
  onCheckedChange,
  disabled = false,
  danger = false,
  icon,
  kbdLabel,
  className,
  children,
}: MenuCheckboxItemImplProps) {
  const [checked, setChecked] = useControl(checkedControl, false);

  return (
    <MenuItemShell
      skin={skin}
      itemRole='menuitemcheckbox'
      itemSlot='menu-checkbox-item'
      familyClass={familyClass}
      ariaChecked={checked}
      indicator='check'
      indicatorShown={checked}
      disabled={disabled}
      danger={danger}
      icon={icon}
      kbdLabel={kbdLabel}
      className={className}
      onClick={() => {
        const next = !checked;
        setChecked(next);
        onCheckedChange?.(next);
      }}
    >
      {children}
    </MenuItemShell>
  );
}

type MenuRadioItemImplProps = MenuFamilyItemProps & {
  checked: boolean;
  onSelect: () => void;
} & MenuItemChromeProps;

export function MenuRadioItemImpl({
  skin,
  familyClass,
  checked,
  onSelect,
  disabled = false,
  danger = false,
  icon,
  kbdLabel,
  className,
  children,
}: MenuRadioItemImplProps) {
  return (
    <MenuItemShell
      skin={skin}
      itemRole='menuitemradio'
      itemSlot='menu-radio-item'
      familyClass={familyClass}
      ariaChecked={checked}
      indicator='dot'
      indicatorShown={checked}
      disabled={disabled}
      danger={danger}
      icon={icon}
      kbdLabel={kbdLabel}
      className={className}
      onClick={onSelect}
    >
      {children}
    </MenuItemShell>
  );
}

type MenuSubTriggerBaseProps = {
  disabled?: boolean;
  className?: string;
  children: ReactNode;
};

type MenuSubTriggerImplProps = MenuFamilyItemProps & MenuSubTriggerBaseProps;

export function MenuSubTriggerImpl({
  skin,
  familyClass,
  disabled = false,
  className,
  children,
}: MenuSubTriggerImplProps) {
  const sub = useSubmenuContext();
  return (
    <button
      ref={sub.triggerRef}
      type='button'
      role='menuitem'
      data-slot='menu-sub-trigger'
      tabIndex={-1}
      aria-haspopup='menu'
      aria-expanded={sub.open}
      aria-owns={sub.open ? sub.contentId : undefined}
      disabled={disabled}
      x-class={[menuItemBase, skin === 'menu' ? menuItemStates : menuPopupItem, menuChevron, familyClass, className]}
      style={sub.floating.triggerStyle}
      onPointerDown={sub.floating.onTriggerPointerDown}
      onPointerEnter={sub.onTriggerPointerEnter}
      onClick={sub.floating.onTriggerClick}
      onKeyDown={sub.handleTriggerKeyDown}
    >
      {children}
    </button>
  );
}

type MenuGroupBaseProps = {
  label: ReactNode;
  className?: string;
  children: ReactNode;
};

type MenuGroupImplProps = {
  familyClass?: string;
} & MenuGroupBaseProps;

export function MenuGroupImpl({ familyClass, label, className, children }: MenuGroupImplProps) {
  const labelId = useId();
  return (
    <div data-slot='group' role='group' aria-labelledby={labelId} x-class={[menuGroup, familyClass, className]}>
      <div id={labelId} data-slot='group-label' x-class={menuGroupLabel}>
        {label}
      </div>
      {children}
    </div>
  );
}

type MenuRadioGroupBaseProps = {
  value?: ControlOrValue<string>;
  onValueChange?: (value: string) => void;
  label?: ReactNode;
  className?: string;
};

type MenuRadioGroupImplProps = {
  familyClass?: string;
} & MenuRadioGroupBaseProps & {
  children: ReactNode;
};

export type {
  MenuCheckboxItemStateProps,
  MenuGroupBaseProps,
  MenuRadioGroupBaseProps,
  MenuSubTriggerBaseProps,
};

export function MenuRadioGroupImpl({
  familyClass,
  value,
  onValueChange,
  label,
  className,
  children,
}: MenuRadioGroupImplProps) {
  const state = useMenuRadioGroup(value, onValueChange);
  const labelId = useId();
  return (
    <MenuRadioGroupProvider value={state}>
      <div
        data-slot='group'
        role='group'
        aria-labelledby={label !== undefined ? labelId : undefined}
        x-class={[menuGroup, familyClass, className]}
      >
        {label !== undefined && (
          <div id={labelId} data-slot='group-label' x-class={menuGroupLabel}>
            {label}
          </div>
        )}
        {children}
      </div>
    </MenuRadioGroupProvider>
  );
}
