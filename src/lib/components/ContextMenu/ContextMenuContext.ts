import type { Dispatch, RefObject, SetStateAction } from 'react';

import type { FloatingBehavior } from '../../utils/floating';

import { createContext, useContext } from 'react';

export type ContextMenuClassNames = {
  root?: string;
  trigger?: string;
  content?: string;
  item?: string;
  separator?: string;
};

type ContextMenuContextValue = {
  open: boolean;
  setOpen: Dispatch<SetStateAction<boolean>>;
  x: number;
  y: number;
  setPosition: (x: number, y: number) => void;
  contentRef: RefObject<HTMLDivElement | null>;
  floating: FloatingBehavior;
  classNames: ContextMenuClassNames | undefined;
};

const ContextMenuContext = createContext<ContextMenuContextValue | undefined>(
  undefined
);

export const ContextMenuProvider = ContextMenuContext.Provider;

export function useContextMenuContext() {
  const ctx = useContext(ContextMenuContext);
  if (!ctx)
    throw new Error('ContextMenu components must be used within <ContextMenu>');
  return ctx;
}
