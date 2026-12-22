import { useCallback, useState } from 'react';

type NavigationKeyEvent = {
  readonly key: string;
  preventDefault: () => void;
};

type QueryHighlightReset = 'first-match' | 'none';

type ListboxQueryReset = {
  query: string;
  reset: QueryHighlightReset;
};

type ListboxNavigation = {
  activeIndex: number;
  handleNavigationKey: (event: NavigationKeyEvent) => boolean;
};

export function useListboxNavigation(
  count: number,
  onNavigate?: () => void,
  queryReset?: ListboxQueryReset
): ListboxNavigation {
  const [activeIndex, setActiveIndex] = useState(-1);
  const [prevQuery, setPrevQuery] = useState(queryReset?.query);
  if (queryReset !== undefined && queryReset.query !== prevQuery) {
    setPrevQuery(queryReset.query);
    setActiveIndex(
      queryReset.reset === 'first-match' ? (count > 0 ? 0 : -1) : -1
    );
  }

  const move = useCallback(
    (delta: 1 | -1) => {
      setActiveIndex((i) => Math.min(Math.max(i + delta, 0), count - 1));
    },
    [count]
  );

  const jump = useCallback(
    (key: 'Home' | 'End') => {
      setActiveIndex(key === 'Home' ? (count > 0 ? 0 : -1) : count - 1);
    },
    [count]
  );

  const handleNavigationKey = useCallback(
    (event: NavigationKeyEvent) => {
      switch (event.key) {
        case 'ArrowDown':
          event.preventDefault();
          onNavigate?.();
          move(1);
          return true;
        case 'ArrowUp':
          event.preventDefault();
          onNavigate?.();
          move(-1);
          return true;
        case 'Home':
          event.preventDefault();
          onNavigate?.();
          jump('Home');
          return true;
        case 'End':
          event.preventDefault();
          onNavigate?.();
          jump('End');
          return true;
        default:
          return false;
      }
    },
    [jump, move, onNavigate]
  );

  return { activeIndex, handleNavigationKey };
}

export type {
  ListboxNavigation,
  ListboxQueryReset,
  NavigationKeyEvent,
  QueryHighlightReset,
};
