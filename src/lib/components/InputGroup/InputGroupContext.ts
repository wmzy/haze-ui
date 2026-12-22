import { createContext, useContext } from 'react';

type InputGroupValue = {
  size: 'sm' | 'md' | 'lg';
  addonClass?: string;
};

const InputGroupContext = createContext<InputGroupValue | undefined>(
  undefined,
);

const InputGroupProvider = InputGroupContext.Provider;

function useInputGroup(): InputGroupValue | undefined {
  return useContext(InputGroupContext);
}

export { InputGroupContext, InputGroupProvider, useInputGroup };
export type { InputGroupValue };
