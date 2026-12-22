import type {
  Dispatch,
  KeyboardEvent as ReactKeyboardEvent,
  RefObject,
  SetStateAction,
} from 'react';
import type { FloatingBehavior } from './floating';

import { useRef } from 'react';

import { useFloating } from './floating';
import { useFocusScope } from './focus-scope';
import { useMenuKeyboard, useRovingTabindex } from './menuKeyboard';
import { useMergedRefs } from './refs';

type UseMenuPanelOptions = {
  open: boolean;
  setOpen: Dispatch<SetStateAction<boolean>>;
  triggerRef: RefObject<HTMLElement | null>;
  selector?: string;
};

export type MenuPanelFocus = 'root' | 'panel' | 'none';

type UseMenuPanelWiringOptions = {
  open: boolean;
  onClose: () => void;
  panelRef: RefObject<HTMLDivElement | null>;
  floating: FloatingBehavior;
  selector?: string;
  focus?: MenuPanelFocus;
};

export function useMenuPanelWiring({
  open,
  onClose,
  panelRef,
  floating,
  selector,
  focus = 'root',
}: UseMenuPanelWiringOptions): {
  handleKeyDown: (event: ReactKeyboardEvent) => void;
  setPanelRef: (node: HTMLDivElement | null) => void;
} {
  useRovingTabindex({ menuRef: panelRef, active: open, selector });
  const handleKeyDown = useMenuKeyboard({
    menuRef: panelRef,
    onClose,
    selector,
  });

  const scopeEnabled =
    focus === 'panel' ? open && floating.shown : focus === 'none' ? false : open;
  const setScope = useFocusScope({
    enabled: scopeEnabled,
    autoFocus: true,
    returnFocus: true,
  });

  const setPanelRef = useMergedRefs(panelRef, setScope);

  return { handleKeyDown, setPanelRef };
}

export function useMenuPanel({
  open,
  setOpen,
  triggerRef,
  selector,
}: UseMenuPanelOptions): {
  floating: FloatingBehavior;
  handleKeyDown: (event: ReactKeyboardEvent) => void;
  panelRef: RefObject<HTMLDivElement | null>;
  setPanelRef: (node: HTMLDivElement | null) => void;
} {
  const panelRef = useRef<HTMLDivElement>(null);

  const floating = useFloating({ open, setOpen, triggerRef, panelRef, animated: true });

  const { handleKeyDown, setPanelRef } = useMenuPanelWiring({
    open,
    onClose: () => setOpen(false),
    panelRef,
    floating,
    selector,
  });

  return { floating, handleKeyDown, panelRef, setPanelRef };
}
