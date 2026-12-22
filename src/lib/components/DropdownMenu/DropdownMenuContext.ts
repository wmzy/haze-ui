import type { Dispatch, RefObject, SetStateAction } from 'react';

import type { FloatingBehavior } from '../../utils/floating';

import { createContext, useContext } from 'react';

export type DropdownMenuClassNames = {
  root?: string;
  trigger?: string;
  content?: string;
  item?: string;
  checkboxItem?: string;
  radioItem?: string;
  group?: string;
  separator?: string;
  sub?: string;
  subTrigger?: string;
  subContent?: string;
};

type DropdownMenuContextValue = {
  open: boolean;
  setOpen: Dispatch<SetStateAction<boolean>>;
  triggerRef: RefObject<HTMLButtonElement | null>;
  contentRef: RefObject<HTMLDivElement | null>;
  contentId: string;
  focusRequestRef: { current: 'first' | 'last' | null };
  floating: FloatingBehavior;
  classNames: DropdownMenuClassNames | undefined;
};

const DropdownMenuContext = createContext<DropdownMenuContextValue | undefined>(
  undefined
);

export const DropdownMenuProvider = DropdownMenuContext.Provider;

export function useDropdownMenuContext() {
  const ctx = useContext(DropdownMenuContext);
  if (!ctx)
    throw new Error(
      'DropdownMenu components must be used within <DropdownMenu>'
    );
  return ctx;
}
