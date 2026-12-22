import { createContext, useContext } from 'react';

type ButtonGroupValue = {
  size: 'sm' | 'md' | 'lg';
  variant: 'solid' | 'outline' | 'ghost';
  disabled: boolean;
  orientation: 'horizontal' | 'vertical';
  separatorClass?: string;
};

const ButtonGroupContext = createContext<ButtonGroupValue | undefined>(
  undefined,
);

const ButtonGroupProvider = ButtonGroupContext.Provider;

function useButtonGroup(): ButtonGroupValue | undefined {
  return useContext(ButtonGroupContext);
}

export { ButtonGroupContext, ButtonGroupProvider, useButtonGroup };
export type { ButtonGroupValue };
