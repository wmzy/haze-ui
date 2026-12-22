import { createContext, useContext } from 'react';

type FloatButtonGroupContextValue = {
  closeMenu: () => void;
};

export const FloatButtonGroupContext = createContext<
  FloatButtonGroupContextValue | undefined
>(undefined);

export function useFloatButtonGroup(): FloatButtonGroupContextValue | undefined {
  return useContext(FloatButtonGroupContext);
}
