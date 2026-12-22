import type { Dispatch, SetStateAction } from 'react';

import { createContext, useContext } from 'react';

export type ScrollbarMode = 'hover' | 'always' | 'scroll';

type ScrollAreaContextValue = {
  mode: ScrollbarMode;
  viewport: HTMLDivElement | null;
  setViewport: Dispatch<SetStateAction<HTMLDivElement | null>>;
  label: string | undefined;
};

const ScrollAreaContext = createContext<ScrollAreaContextValue | undefined>(
  undefined
);

export const ScrollAreaProvider = ScrollAreaContext.Provider;

export function useScrollAreaContext() {
  const ctx = useContext(ScrollAreaContext);
  if (!ctx) {
    throw new Error('ScrollArea compound parts must be used within <ScrollArea>');
  }
  return ctx;
}
