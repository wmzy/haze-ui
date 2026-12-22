import type { ComponentPropsWithoutRef, KeyboardEvent as ReactKeyboardEvent, ReactNode } from 'react';
import type { ControlOrValue } from 'react-use-control';

import { useCallback, useId, useMemo } from 'react';
import { useControl } from 'react-use-control';

import { focusRingVisible } from '../../utils/focus-ring';
import { useOpenWithChange } from '../../utils/floating';

import {
  groupAnchor,
  anchored,
  menuList,
  iconBox,
  iconOpen,
  descBox,
  fab,
  shapes,
  variants,
} from './float-button-styles';
import { PlusGlyph } from './float-button-glyphs';
import { FloatButtonGroupContext } from './float-button-context';

type FloatButtonGroupProps = {
  open?: ControlOrValue<boolean>;
  onOpenChange?: (open: boolean) => void;
  icon?: ReactNode;
  description?: ReactNode;
  shape?: 'circle' | 'square';
  variant?: 'solid' | 'outline' | 'ghost';
  children: ReactNode;
} & Omit<ComponentPropsWithoutRef<'div'>, 'children'>;

export default function FloatButtonGroup({
  open: openControl,
  onOpenChange,
  icon,
  description,
  shape = 'circle',
  variant = 'solid',
  children,
  className,
  onKeyDown,
  ...rest
}: FloatButtonGroupProps) {
  const [open, setOpen] = useControl(openControl, false);
  const listId = useId();
  const state = open ? 'open' : 'closed';

  const update = useOpenWithChange(open, setOpen, onOpenChange);

  const closeMenu = useCallback(() => {
    if (open) update(false);
  }, [open, update]);

  const contextValue = useMemo(() => ({ closeMenu }), [closeMenu]);

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.key === 'Escape') closeMenu();
  };

  return (
    <FloatButtonGroupContext.Provider value={contextValue}>
      <div
        data-slot='float-button-group'
        x-class={[groupAnchor, anchored, className]}
        data-state={state}
        onKeyDown={handleKeyDown}
        {...rest}
      >
        <div id={listId} data-slot='list' x-class={[menuList]} data-state={state}>
          <div>{children}</div>
        </div>
        <button
          type='button'
          data-slot='trigger'
          x-class={[fab, focusRingVisible, shapes[shape], variants[variant]]}
          data-state={state}
          aria-expanded={open}
          aria-controls={listId}
          onClick={() => update(!open)}
        >
          <span data-slot='icon' x-class={[iconBox, open && iconOpen]} aria-hidden='true'>
            {icon ?? <PlusGlyph />}
          </span>
          {description != null && <span data-slot='description' x-class={[descBox]}>{description}</span>}
        </button>
      </div>
    </FloatButtonGroupContext.Provider>
  );
}

export type { FloatButtonGroupProps };
