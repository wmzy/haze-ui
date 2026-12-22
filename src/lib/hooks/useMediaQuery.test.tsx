import { act, renderHook } from '@testing-library/react';
import { renderToString } from 'react-dom/server';

import { useMediaQuery } from './useMediaQuery';

type MqlEntry = { matches: boolean; listeners: Set<() => void> };

function installMatchMedia() {
  const lists = new Map<string, MqlEntry>();

  const entryOf = (query: string): MqlEntry => {
    const existing = lists.get(query);
    if (existing !== undefined) return existing;
    const created: MqlEntry = { matches: false, listeners: new Set() };
    lists.set(query, created);
    return created;
  };

  const matchMedia = (query: string): MediaQueryList => {
    const entry = entryOf(query);
    return {
      matches: entry.matches,
      media: query,
      onchange: null,
      addEventListener: (type: string, listener: () => void) => {
        if (type === 'change') entry.listeners.add(listener);
      },
      removeEventListener: (type: string, listener: () => void) => {
        if (type === 'change') entry.listeners.delete(listener);
      },
      addListener: (listener: () => void) => entry.listeners.add(listener),
      removeListener: (listener: () => void) => entry.listeners.delete(listener),
      dispatchEvent: () => true,
    } as unknown as MediaQueryList;
  };

  window.matchMedia = matchMedia;

  return {
    setMatches(query: string, matches: boolean) {
      const entry = entryOf(query);
      if (entry.matches === matches) return;
      entry.matches = matches;
      for (const listener of [...entry.listeners]) listener();
    },
    listenerCount: (query: string) => entryOf(query).listeners.size,
    uninstall() {
      Reflect.deleteProperty(window, 'matchMedia');
    },
  };
}

const QUERY = '(min-width: 600px)';

describe('useMediaQuery', () => {
  it('returns the current match state and re-renders on change events', () => {
    const mq = installMatchMedia();
    try {
      mq.setMatches(QUERY, true);
      const { result } = renderHook(() => useMediaQuery(QUERY));
      expect(result.current).toBe(true);

      act(() => mq.setMatches(QUERY, false));
      expect(result.current).toBe(false);

      act(() => mq.setMatches(QUERY, true));
      expect(result.current).toBe(true);
    } finally {
      mq.uninstall();
    }
  });

  it('defaults to false when the query does not match', () => {
    const mq = installMatchMedia();
    try {
      const { result } = renderHook(() => useMediaQuery('(orientation: portrait)'));
      expect(result.current).toBe(false);
    } finally {
      mq.uninstall();
    }
  });

  it('subscribes on mount and unsubscribes on unmount', () => {
    const mq = installMatchMedia();
    try {
      const { unmount } = renderHook(() => useMediaQuery(QUERY));
      expect(mq.listenerCount(QUERY)).toBe(1);
      unmount();
      expect(mq.listenerCount(QUERY)).toBe(0);
    } finally {
      mq.uninstall();
    }
  });

  it('re-subscribes when the query changes', () => {
    const mq = installMatchMedia();
    try {
      const nextQuery = '(min-width: 900px)';
      mq.setMatches(nextQuery, true);
      const { result, rerender, unmount } = renderHook(
        ({ q }: { q: string }) => useMediaQuery(q),
        { initialProps: { q: QUERY } }
      );
      expect(mq.listenerCount(QUERY)).toBe(1);

      rerender({ q: nextQuery });
      expect(result.current).toBe(true);
      expect(mq.listenerCount(QUERY)).toBe(0);
      expect(mq.listenerCount(nextQuery)).toBe(1);
      unmount();
    } finally {
      mq.uninstall();
    }
  });

  it('server-renders false without ever touching matchMedia', () => {
    function Probe() {
      return <span>{String(useMediaQuery(QUERY))}</span>;
    }
    window.matchMedia = (): MediaQueryList => {
      throw new Error('matchMedia must not be called during SSR render');
    };
    try {
      const html = renderToString(<Probe />);
      expect(html).toContain('false');
    } finally {
      Reflect.deleteProperty(window, 'matchMedia');
    }
  });
});
