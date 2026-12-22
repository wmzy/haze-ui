import type { ReactNode, Ref } from 'react';
import type { ControlOrValue } from 'react-use-control';
import type { CollisionPadding } from '../../utils/collision';
import type { MenuDataItem } from '../../utils/menuItems';
import type { DropdownMenuClassNames } from './DropdownMenuContext';

import { useId, useRef } from 'react';
import { css } from '@linaria/core';
import { useControl } from 'react-use-control';

import {
  useFloating,
  useFloatingHandle,
  useOpenWithChange,
} from '../../utils/floating';
import { renderMenuDataItems } from '../../utils/menuItems';
import { useCollisionStrategy } from '../../utils/use-collision-strategy';

import DropdownMenuCheckboxItem from './DropdownMenuCheckboxItem';
import DropdownMenuContent from './DropdownMenuContent';
import DropdownMenuGroup from './DropdownMenuGroup';
import DropdownMenuItem from './DropdownMenuItem';
import DropdownMenuRadioGroup from './DropdownMenuRadioGroup';
import DropdownMenuRadioItem from './DropdownMenuRadioItem';
import DropdownMenuSeparator from './DropdownMenuSeparator';
import DropdownMenuSub from './DropdownMenuSub';
import DropdownMenuSubContent from './DropdownMenuSubContent';
import DropdownMenuSubTrigger from './DropdownMenuSubTrigger';
import DropdownMenuTrigger from './DropdownMenuTrigger';

import { DropdownMenuProvider } from './DropdownMenuContext';

type DropdownMenuHandle = {
  open: () => void;
  close: () => void;
  focusTrigger: () => void;
};

type DropdownMenuProps = {
  open?: ControlOrValue<boolean>;
  onOpenChange?: (open: boolean) => void;
  collisionPadding?: CollisionPadding;
  items?: MenuDataItem[];
  classNames?: DropdownMenuClassNames;
  children?: ReactNode;
  className?: string;
  ref?: Ref<DropdownMenuHandle>;
};

const wrapper = css`
  position: relative;
  display: inline-block;
`;

const dropdownMenuFamily = {
  Item: DropdownMenuItem,
  CheckboxItem: DropdownMenuCheckboxItem,
  RadioGroup: DropdownMenuRadioGroup,
  RadioItem: DropdownMenuRadioItem,
  Group: DropdownMenuGroup,
  Divider: DropdownMenuSeparator,
  Sub: DropdownMenuSub,
  SubTrigger: DropdownMenuSubTrigger,
  SubContent: DropdownMenuSubContent,
};

export default function DropdownMenu({
  open: openControl,
  onOpenChange,
  collisionPadding,
  items,
  classNames,
  children,
  className,
  ref,
}: DropdownMenuProps) {
  const [open, setOpen] = useControl(openControl, false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const contentId = useId();
  const focusRequestRef = useRef<'first' | 'last' | null>(null);

  const handleSetOpen = useOpenWithChange(open, setOpen, onOpenChange);

  useFloatingHandle({ ref, setOpen: handleSetOpen, triggerRef });

  const collision = useCollisionStrategy(collisionPadding);

  const floating = useFloating({
    open,
    setOpen: handleSetOpen,
    triggerRef,
    panelRef: contentRef,
    animated: true,
    collision,
  });

  return (
    <DropdownMenuProvider
      value={{
        open,
        setOpen: handleSetOpen,
        triggerRef,
        contentRef,
        contentId,
        focusRequestRef,
        floating,
        classNames,
      }}
    >
      <div
        data-slot='dropdown-menu'
        x-class={[wrapper, classNames?.root, className]}
      >
        {items !== undefined ? (
          <>
            <DropdownMenuTrigger>⋯</DropdownMenuTrigger>
            <DropdownMenuContent>
              {renderMenuDataItems(items, dropdownMenuFamily)}
            </DropdownMenuContent>
          </>
        ) : (
          children
        )}
      </div>
    </DropdownMenuProvider>
  );
}

export type { DropdownMenuProps, DropdownMenuHandle };
export type { MenuDataItem as DropdownMenuDataItem };
