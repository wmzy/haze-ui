import { createContext, useContext } from 'react';

export type TableClassNames = {
  wrapper?: string;
  head?: string;
  body?: string;
  row?: string;
  cell?: string;
};

const TableClassNamesContext = createContext<TableClassNames | undefined>(
  undefined
);

export const TableClassNamesProvider = TableClassNamesContext.Provider;

export function useTableClassNames() {
  return useContext(TableClassNamesContext);
}
