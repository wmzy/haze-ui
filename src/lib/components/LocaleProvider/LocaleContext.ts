import type { Direction } from '../../utils/direction';
import type { HazeStrings } from './locale';

import { createContext } from 'react';

type HazeStringsOverrides = {
  [K in keyof HazeStrings]?: Partial<HazeStrings[K]>;
};

type LocaleContextValue = {
  locale?: string;
  direction?: Direction;
  strings?: HazeStringsOverrides;
  parent?: LocaleContextValue;
};

const LocaleContext = createContext<LocaleContextValue | undefined>(undefined);

export { LocaleContext };
export type { HazeStringsOverrides, LocaleContextValue };
