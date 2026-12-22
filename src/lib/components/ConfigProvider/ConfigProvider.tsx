import type { ReactNode } from 'react';

import type { HazeConfig, HazeDensity } from './ConfigContext';

import { useContext, useMemo } from 'react';

import { ConfigContext, mergeConfig } from './ConfigContext';

type ConfigProviderProps = {
  defaults?: HazeConfig;
  density?: HazeDensity;
  children: ReactNode;
};

export default function ConfigProvider({
  defaults,
  density,
  children,
}: ConfigProviderProps) {
  const parent = useContext(ConfigContext);
  const value = useMemo(
    () => ({
      defaults: mergeConfig(parent?.defaults, defaults),
      density: density ?? parent?.density ?? 'normal',
    }),
    [parent, defaults, density]
  );

  return (
    <ConfigContext.Provider value={value}>{children}</ConfigContext.Provider>
  );
}

export type { ConfigProviderProps };
