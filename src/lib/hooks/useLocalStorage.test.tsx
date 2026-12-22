import { act, renderHook } from '@testing-library/react';
import { useControl } from 'react-use-control';

import { useLocalStorage } from './useLocalStorage';

const KEY = 'haze-use-local-storage-test';

function dispatchStorage(
  key: string,
  newValue: string | null,
  area: Storage = window.localStorage
) {
  window.dispatchEvent(new StorageEvent('storage', { key, newValue, storageArea: area }));
}

beforeEach(() => {
  window.localStorage.clear();
});

describe('useLocalStorage', () => {
  it('lazily restores the persisted value over any initial (incl. plain-value form)', () => {
    window.localStorage.setItem(KEY, JSON.stringify(42));
    const { result, rerender } = renderHook(
      ({ initial }: { initial: number }) => useLocalStorage<number>(KEY, undefined, initial),
      { initialProps: { initial: 0 } }
    );
    expect(result.current[0]).toBe(42);
    rerender({ initial: 99 });
    expect(result.current[0]).toBe(42);

    const plain = renderHook(() => useLocalStorage<number>(KEY, 7, 0));
    expect(plain.result.current[0]).toBe(42);
  });

  it('falls back to initial when nothing is stored, then persists writes and restores on remount', () => {
    const first = renderHook(() => useLocalStorage<string>(KEY, undefined, 'a'));
    expect(first.result.current[0]).toBe('a');
    expect(window.localStorage.getItem(KEY)).toBe(JSON.stringify('a'));

    act(() => {
      first.result.current[1]('b');
    });
    expect(window.localStorage.getItem(KEY)).toBe(JSON.stringify('b'));
    first.unmount();

    const second = renderHook(() => useLocalStorage<string>(KEY, undefined, 'a'));
    expect(second.result.current[0]).toBe('b');
  });

  it('falls back to initial on corrupted JSON and self-heals the entry', () => {
    window.localStorage.setItem(KEY, '{corrupt');
    const { result } = renderHook(() => useLocalStorage<string>(KEY, undefined, 'fresh'));
    expect(result.current[0]).toBe('fresh');
    expect(window.localStorage.getItem(KEY)).toBe(JSON.stringify('fresh'));

    act(() => {
      result.current[1]('healed');
    });
    expect(window.localStorage.getItem(KEY)).toBe(JSON.stringify('healed'));
  });

  it('syncs from cross-tab storage events only in uncontrolled mode', () => {
    const { result } = renderHook(() => useLocalStorage<string>(KEY, undefined, 'local'));
    expect(result.current[0]).toBe('local');

    act(() => {
      dispatchStorage('other-key', JSON.stringify('nope'));
    });
    expect(result.current[0]).toBe('local');

    act(() => {
      dispatchStorage(KEY, JSON.stringify('from-session'), window.sessionStorage);
    });
    expect(result.current[0]).toBe('local');

    act(() => {
      dispatchStorage(KEY, JSON.stringify('remote'));
    });
    expect(result.current[0]).toBe('remote');

    act(() => {
      dispatchStorage(KEY, null);
    });
    expect(result.current[0]).toBe('remote');

    act(() => {
      dispatchStorage(KEY, '{corrupt');
    });
    expect(result.current[0]).toBe('remote');
  });

  it('controlled mode: control wins over storage, no write-back, no event sync', () => {
    window.localStorage.setItem(KEY, JSON.stringify('disk'));

    const { result } = renderHook(() => {
      const [seed, setSeed, control] = useControl<string>(undefined, 'seed');
      const [stored, setStored] = useLocalStorage(KEY, control, 'fallback');
      return { seed, setSeed, control, stored, setStored };
    });
    expect(result.current.stored).toBe('seed');

    act(() => {
      dispatchStorage(KEY, JSON.stringify('remote'));
    });
    expect(result.current.stored).toBe('seed');

    act(() => {
      result.current.setStored('typed');
    });
    expect(result.current.stored).toBe('typed');
    expect(result.current.seed).toBe('typed');
    expect(window.localStorage.getItem(KEY)).toBe(JSON.stringify('disk'));
  });
});
