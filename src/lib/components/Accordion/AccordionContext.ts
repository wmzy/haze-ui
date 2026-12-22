import {createContext, useContext} from 'react';

export type AccordionClassNames = {
  accordion?: string;
  item?: string;
  summary?: string;
  content?: string;
};

type AccordionContextValue = {
  openKeys: string[];
  toggleItem: (key: string) => void;
  classNames: AccordionClassNames | undefined;
};

const AccordionContext = createContext<AccordionContextValue | undefined>(undefined);

export const AccordionProvider = AccordionContext.Provider;

export function useAccordionContext() {
  return useContext(AccordionContext);
}
