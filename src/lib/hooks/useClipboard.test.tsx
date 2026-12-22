import { act, renderHook } from '@testing-library/react';

import { stubClipboard } from '../utils/testing/stub-clipboard';

import { useClipboard } from './useClipboard';

function stubExecCommand(impl: () => boolean) {
  const fn = vi.fn(impl);
  // eslint-disable-next-line @typescript-eslint/no-deprecated
  document.execCommand = fn;
  return {
    fn,
    restore: () => {
      Reflect.deleteProperty(document, 'execCommand');
    },
  };
}

describe('useClipboard', () => {
  it('copies via the async clipboard API and resets copied after resetMs', async () => {
    vi.useFakeTimers();
    const written: string[] = [];
    const { restore } = stubClipboard((text) => {
      written.push(text);
      return Promise.resolve();
    });
    try {
      const { result } = renderHook(() => useClipboard(2000));
      let ok: boolean | undefined;
      await act(async () => {
        ok = await result.current.copy('haze');
      });
      expect(ok).toBe(true);
      expect(written).toEqual(['haze']);
      expect(result.current.copied).toBe(true);

      act(() => {
        vi.advanceTimersByTime(1999);
      });
      expect(result.current.copied).toBe(true);
      act(() => {
        vi.advanceTimersByTime(1);
      });
      expect(result.current.copied).toBe(false);
    } finally {
      restore();
      vi.useRealTimers();
    }
  });

  it('falls back to execCommand when the clipboard API rejects', async () => {
    vi.useFakeTimers();
    const { restore } = stubClipboard(() =>
      Promise.reject(new DOMException('Permission denied', 'NotAllowedError'))
    );
    const exec = stubExecCommand(() => true);
    try {
      const { result } = renderHook(() => useClipboard());
      let ok: boolean | undefined;
      await act(async () => {
        ok = await result.current.copy('legacy');
      });
      expect(ok).toBe(true);
      expect(exec.fn).toHaveBeenCalledWith('copy');
      expect(result.current.copied).toBe(true);
      expect(document.querySelector('textarea')).toBeNull();
    } finally {
      exec.restore();
      restore();
      vi.useRealTimers();
    }
  });

  it('falls back to execCommand when navigator.clipboard is absent', async () => {
    vi.useFakeTimers();
    const exec = stubExecCommand(() => true);
    try {
      const { result } = renderHook(() => useClipboard());
      let ok: boolean | undefined;
      await act(async () => {
        ok = await result.current.copy('no-api');
      });
      expect(ok).toBe(true);
      expect(exec.fn).toHaveBeenCalledWith('copy');
    } finally {
      exec.restore();
      vi.useRealTimers();
    }
  });

  it('returns false and keeps copied off when both paths fail', async () => {
    vi.useFakeTimers();
    const { restore } = stubClipboard(() =>
      Promise.reject(new DOMException('Permission denied', 'NotAllowedError'))
    );
    const exec = stubExecCommand(() => false);
    try {
      const { result } = renderHook(() => useClipboard());
      let ok: boolean | undefined;
      await act(async () => {
        ok = await result.current.copy('doomed');
      });
      expect(ok).toBe(false);
      expect(result.current.copied).toBe(false);
      act(() => {
        vi.advanceTimersByTime(0);
      });
      expect(vi.getTimerCount()).toBe(0);
    } finally {
      exec.restore();
      restore();
      vi.useRealTimers();
    }
  });

  it('restarts the reset window when copying again mid-window', async () => {
    vi.useFakeTimers();
    const { restore } = stubClipboard(() => Promise.resolve());
    try {
      const { result } = renderHook(() => useClipboard(2000));
      await act(async () => {
        await result.current.copy('one');
      });
      act(() => {
        vi.advanceTimersByTime(1500);
      });
      await act(async () => {
        await result.current.copy('two');
      });
      expect(result.current.copied).toBe(true);
      act(() => {
        vi.advanceTimersByTime(1500);
      });
      expect(result.current.copied).toBe(true);
      act(() => {
        vi.advanceTimersByTime(500);
      });
      expect(result.current.copied).toBe(false);
    } finally {
      restore();
      vi.useRealTimers();
    }
  });

  it('clears the pending reset timer on unmount', async () => {
    vi.useFakeTimers();
    const { restore } = stubClipboard(() => Promise.resolve());
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    try {
      const { result, unmount } = renderHook(() => useClipboard());
      await act(async () => {
        await result.current.copy('bye');
      });
      unmount();
      expect(vi.getTimerCount()).toBe(0);
      act(() => {
        vi.advanceTimersByTime(10_000);
      });
      expect(errorSpy).not.toHaveBeenCalled();
    } finally {
      errorSpy.mockRestore();
      restore();
      vi.useRealTimers();
    }
  });
});
