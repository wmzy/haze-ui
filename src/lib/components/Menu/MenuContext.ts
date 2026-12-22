import { createContext, useContext } from 'react';

export type MenuClassNames = {
  root?: string;
  trigger?: string;
  panel?: string;
  item?: string;
  checkboxItem?: string;
  radioItem?: string;
  group?: string;
  divider?: string;
  sub?: string;
  subTrigger?: string;
  subContent?: string;
};

const MenuClassNamesContext = createContext<MenuClassNames | undefined>(
  undefined
);

export const MenuClassNamesProvider = MenuClassNamesContext.Provider;

export function useMenuClassNames() {
  return useContext(MenuClassNamesContext);
}
