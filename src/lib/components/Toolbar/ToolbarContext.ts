import {createContext, useContext} from 'react';

type ToolbarOrientation = 'horizontal' | 'vertical';

const ToolbarContext = createContext<ToolbarOrientation | undefined>(undefined);

export const ToolbarProvider = ToolbarContext.Provider;

export function useToolbarOrientation(): ToolbarOrientation {
  const orientation = useContext(ToolbarContext);
  return orientation ?? 'horizontal';
}
