import type {Dispatch, RefObject, SetStateAction} from 'react';
import type {FloatingBehavior} from '../../utils/floating';

import {createContext, useContext} from 'react';

export type NavigationMenuClassNames = {
  root?: string;
  list?: string;
  item?: string;
  trigger?: string;
  content?: string;
};

type NavigationMenuContextValue = {
  activeValue: string | null;
  setActiveValue: Dispatch<SetStateAction<string | null>>;
  hoverTrigger: (value: string) => void;
  scheduleClose: () => void;
  cancelHoverTimers: () => void;
  contentId: (value: string) => string;
  triggerId: (value: string) => string;
  classNames: NavigationMenuClassNames | undefined;
  stretchToTrigger: boolean;
};

const NavigationMenuContext = createContext<NavigationMenuContextValue | undefined>(
  undefined
);

export const NavigationMenuProvider = NavigationMenuContext.Provider;

export function useNavigationMenuContext() {
  const ctx = useContext(NavigationMenuContext);
  if (!ctx) {
    throw new Error(
      'NavigationMenu compound components must be used within <NavigationMenu>'
    );
  }
  return ctx;
}

type NavigationMenuItemContextValue = {
  value: string;
  open: boolean;
  floating: FloatingBehavior;
  triggerRef: RefObject<HTMLButtonElement | null>;
  panelRef: RefObject<HTMLDivElement | null>;
  hasContent: boolean;
};

const NavigationMenuItemContext = createContext<
  NavigationMenuItemContextValue | undefined
>(undefined);

export const NavigationMenuItemProvider = NavigationMenuItemContext.Provider;

export function useNavigationMenuItemContext() {
  const ctx = useContext(NavigationMenuItemContext);
  if (!ctx) {
    throw new Error(
      'NavigationMenuTrigger and NavigationMenuContent must be used within <NavigationMenuItem>'
    );
  }
  return ctx;
}

export function isFocusInsidePanel(panel: HTMLElement | null): boolean {
  return (
    panel !== null &&
    document.activeElement instanceof Node &&
    panel.contains(document.activeElement)
  );
}
