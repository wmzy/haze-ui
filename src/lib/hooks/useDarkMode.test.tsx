import { act, render, renderHook } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { vi } from 'vitest';

import { useDarkMode } from './useDarkMode';

const { lightTheme, darkTheme } = vi.hoisted(() => ({
  lightTheme: 'haze-light-theme-stub',
  darkTheme: 'haze-dark-theme-stub',
}));

vi.mock('@/lib/tokens', () => ({ lightTheme, darkTheme }));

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

  window.matchMedia = ((query: string): MediaQueryList => {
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
  });

  return {
    setMatches(query: string, matches: boolean) {
      const entry = entryOf(query);
      if (entry.matches === matches) return;
      entry.matches = matches;
      for (const listener of [...entry.listeners]) listener();
    },
    uninstall() {
      Reflect.deleteProperty(window, 'matchMedia');
    },
  };
}

const KEY = 'haze-use-dark-mode-test';
const QUERY = '(prefers-color-scheme: dark)';

afterEach(() => {
  document.documentElement.classList.remove(lightTheme, darkTheme);
  window.localStorage.clear();
  vi.restoreAllMocks();
});

describe('useDarkMode', () => {
  it('switches the theme class on the target when toggled to dark (and back)', () => {
    const { result } = renderHook(() => useDarkMode({ storageKey: KEY }));

    expect(result.current[0]).toBe(false);
    expect(result.current[2]).toBe('system');
    expect(document.documentElement.className).toContain(lightTheme);
    expect(document.documentElement.className).not.toContain(darkTheme);

    act(() => result.current[1](true));
    expect(result.current[0]).toBe(true);
    expect(result.current[2]).toBe('dark');
    expect(document.documentElement.className).toContain(darkTheme);
    expect(document.documentElement.className).not.toContain(lightTheme);

    act(() => result.current[1]((prev) => !prev));
    expect(result.current[0]).toBe(false);
    expect(result.current[2]).toBe('light');
    expect(document.documentElement.className).toContain(lightTheme);
    expect(document.documentElement.className).not.toContain(darkTheme);
  });

  it('persists mode changes and restores the stored mode over defaultMode', () => {
    const first = renderHook(() => useDarkMode({ storageKey: KEY }));
    act(() => first.result.current[3]('dark'));
    expect(window.localStorage.getItem(KEY)).toBe(JSON.stringify('dark'));
    first.unmount();

    const second = renderHook(() =>
      useDarkMode({ storageKey: KEY, defaultMode: 'light' })
    );
    expect(second.result.current[0]).toBe(true);
    expect(second.result.current[2]).toBe('dark');
  });

  it('follows the mocked media query while mode is system, then detaches on explicit mode', () => {
    const mq = installMatchMedia();
    try {
      const { result } = renderHook(() => useDarkMode({ storageKey: KEY }));
      expect(result.current[0]).toBe(false);

      act(() => mq.setMatches(QUERY, true));
      expect(result.current[0]).toBe(true);
      expect(document.documentElement.className).toContain(darkTheme);

      act(() => mq.setMatches(QUERY, false));
      expect(result.current[0]).toBe(false);
      expect(document.documentElement.className).toContain(lightTheme);

      act(() => result.current[3]('dark'));
      act(() => mq.setMatches(QUERY, false));
      expect(result.current[0]).toBe(true);
    } finally {
      mq.uninstall();
    }
  });

  it('defaultMode light ignores a dark system preference', () => {
    const mq = installMatchMedia();
    try {
      mq.setMatches(QUERY, true);
      const { result } = renderHook(() =>
        useDarkMode({ storageKey: KEY, defaultMode: 'light' })
      );
      expect(result.current[2]).toBe('light');
      expect(result.current[0]).toBe(false);
      expect(document.documentElement.className).toContain(lightTheme);
    } finally {
      mq.uninstall();
    }
  });

  it('applies the theme class to a custom target (element or ref)', () => {
    const target = document.createElement('section');
    document.body.append(target);

    const { result } = renderHook(() => useDarkMode({ storageKey: KEY, target }));
    act(() => result.current[1](true));
    expect(target.className).toContain(darkTheme);
    expect(document.documentElement.className).not.toContain(darkTheme);

    const ref = { current: null as HTMLElement | null };
    const { result: refResult } = renderHook(() =>
      useDarkMode({ storageKey: KEY, target: ref })
    );
    expect(ref.current).toBeNull();

    const Probe = ({ target }: { target: { current: HTMLElement | null } }) => {
      const [, setIsDark] = useDarkMode({ storageKey: KEY, target });
      return (
        <div
          ref={(node) => {
            target.current = node;
          }}
          onClick={() => setIsDark(true)}
        />
      );
    };
    render(<Probe target={ref} />);
    expect(ref.current).not.toBeNull();
    expect(ref.current?.className).toContain(darkTheme);

    target.remove();
  });

  it('falls back to defaultMode on an invalid stored value', () => {
    window.localStorage.setItem(KEY, JSON.stringify('blue'));
    const { result } = renderHook(() =>
      useDarkMode({ storageKey: KEY, defaultMode: 'light' })
    );
    expect(result.current[2]).toBe('light');
    expect(result.current[0]).toBe(false);
  });

  it('does not throw when localStorage is unavailable', () => {
    const descriptor = Object.getOwnPropertyDescriptor(window, 'localStorage');
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      get() {
        throw new Error('SecurityError: storage denied');
      },
    });
    try {
      const { result } = renderHook(() => useDarkMode({ storageKey: KEY }));
      expect(result.current[2]).toBe('system');

      act(() => result.current[1](true));
      expect(result.current[0]).toBe(true);
      expect(result.current[2]).toBe('dark');
      expect(document.documentElement.className).toContain(darkTheme);
    } finally {
      if (descriptor !== undefined) {
        Object.defineProperty(window, 'localStorage', descriptor);
      } else {
        Reflect.deleteProperty(window, 'localStorage');
      }
    }
  });

  it('server-renders without touching documentElement', () => {
    const Probe = () => {
      const [isDark, , mode] = useDarkMode({ storageKey: KEY });
      return (
        <span data-dark={isDark} data-mode={mode}>
          ssr
        </span>
      );
    };
    const html = renderToString(<Probe />);
    expect(html).toContain('data-mode="system"');
    expect(document.documentElement.className).not.toContain(darkTheme);
    expect(document.documentElement.className).not.toContain(lightTheme);
  });
});
