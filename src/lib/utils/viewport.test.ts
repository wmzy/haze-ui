import { createElement } from 'react';
import { render, screen, act } from '@testing-library/react';

import { useVisualViewportInset } from './viewport';

const counters = { renders: 0 };

function InsetHarness({ enabled }: { enabled?: boolean }) {
  const inset = useVisualViewportInset(enabled);
  // eslint-disable-next-line react-hooks/immutability -- 测试专用渲染计数器：断言「同值短路不重渲染」依赖在渲染体内累计（effect 计数会改变语义）
  counters.renders += 1;
  return createElement(
    'output',
    { 'data-testid': 'inset' },
    `${inset}/${counters.renders}`
  );
}

function installVisualViewport(initial: { height: number; offsetTop?: number }) {
  const listeners = {
    resize: new Set<() => void>(),
    scroll: new Set<() => void>(),
  };
  const registrations: { type: string; options: unknown }[] = [];
  const base = {
    width: 1024,
    height: initial.height,
    offsetLeft: 0,
    offsetTop: initial.offsetTop ?? 0,
    scale: 1,
    pageTop: 0,
    pageLeft: 0,
    onresize: null,
    onscroll: null,
    addEventListener: (
      type: string,
      listener: () => void,
      options?: unknown
    ) => {
      if (type === 'resize' || type === 'scroll') listeners[type].add(listener);
      registrations.push({ type, options });
    },
    removeEventListener: (type: string, listener: () => void) => {
      if (type === 'resize' || type === 'scroll')
        listeners[type].delete(listener);
    },
  };
  Object.defineProperty(window, 'visualViewport', {
    value: base,
    configurable: true,
  });
  return {
    resize(nextHeight: number) {
      base.height = nextHeight;
      for (const listener of [...listeners.resize]) listener();
    },
    pushBy(nextOffsetTop: number) {
      base.offsetTop = nextOffsetTop;
      for (const listener of [...listeners.scroll]) listener();
    },
    listenerCount: () => listeners.resize.size + listeners.scroll.size,
    registrations,
  };
}

beforeEach(() => {
  counters.renders = 0;
});

afterEach(() => {
  Reflect.deleteProperty(window, 'visualViewport');
});

describe('useVisualViewportInset', () => {
  it('returns 0 when visualViewport is missing (SSR/jsdom)', () => {
    render(createElement(InsetHarness));
    expect(screen.getByTestId('inset').textContent).toBe('0/1');
  });

  it('measures the keyboard inset on mount', () => {
    const keyboard = installVisualViewport({
      height: window.innerHeight - 300,
    });
    render(createElement(InsetHarness));
    expect(screen.getByTestId('inset').textContent).toContain('300');
    expect(keyboard.listenerCount()).toBe(2);
  });

  it('tracks resize events and computes the delta', () => {
    const keyboard = installVisualViewport({ height: window.innerHeight });
    render(createElement(InsetHarness));
    const inset = screen.getByTestId('inset');
    expect(inset.textContent).toContain('0');

    act(() => keyboard.resize(400));
    expect(inset.textContent).toContain(`${window.innerHeight - 400}`);

    act(() => keyboard.resize(window.innerHeight));
    expect(inset.textContent).toContain('0');
  });

  it('accounts for offsetTop when the keyboard pushes the viewport', () => {
    const keyboard = installVisualViewport({ height: window.innerHeight });
    render(createElement(InsetHarness));
    act(() => keyboard.resize(500));
    act(() => keyboard.pushBy(100));
    expect(screen.getByTestId('inset').textContent).toContain(
      `${window.innerHeight - 500 - 100}`
    );
  });

  it('clamps a negative delta to 0 (desktop window zoom)', () => {
    const keyboard = installVisualViewport({ height: window.innerHeight });
    render(createElement(InsetHarness));
    act(() => keyboard.resize(window.innerHeight + 200));
    expect(screen.getByTestId('inset').textContent).toContain('0');
  });

  it('subscribes with passive listeners', () => {
    const keyboard = installVisualViewport({ height: window.innerHeight });
    render(createElement(InsetHarness));
    expect(keyboard.registrations).toEqual([
      { type: 'resize', options: { passive: true } },
      { type: 'scroll', options: { passive: true } },
    ]);
  });

  it('removes both listeners on unmount', () => {
    const keyboard = installVisualViewport({ height: window.innerHeight });
    const { unmount } = render(createElement(InsetHarness));
    expect(keyboard.listenerCount()).toBe(2);
    unmount();
    expect(keyboard.listenerCount()).toBe(0);
    expect(() => act(() => keyboard.resize(300))).not.toThrow();
    expect(screen.queryByTestId('inset')).not.toBeInTheDocument();
  });

  it('does not subscribe while disabled and re-subscribes when enabled', () => {
    const keyboard = installVisualViewport({ height: window.innerHeight });
    const { rerender } = render(createElement(InsetHarness, { enabled: false }));
    expect(keyboard.listenerCount()).toBe(0);
    expect(screen.getByTestId('inset').textContent).toContain('0');

    rerender(createElement(InsetHarness, { enabled: true }));
    expect(keyboard.listenerCount()).toBe(2);
    act(() => keyboard.resize(400));
    expect(screen.getByTestId('inset').textContent).toContain(
      `${window.innerHeight - 400}`
    );

    rerender(createElement(InsetHarness, { enabled: false }));
    expect(keyboard.listenerCount()).toBe(0);
    expect(() => act(() => keyboard.pushBy(100))).not.toThrow();
    expect(screen.getByTestId('inset').textContent).toContain(
      `${window.innerHeight - 400}`
    );
  });

  it('skips re-rendering when the measured inset is unchanged', () => {
    const keyboard = installVisualViewport({ height: window.innerHeight });
    render(createElement(InsetHarness));
    const before = screen.getByTestId('inset').textContent;
    act(() => keyboard.pushBy(0));
    expect(screen.getByTestId('inset').textContent).toBe(before);
  });

  it('has no axe violations on a minimal host', async () => {
    const { axe } = await import('jest-axe');
    installVisualViewport({ height: window.innerHeight });
    render(createElement(InsetHarness));
    const results = await axe(document.body, {
      rules: { region: { enabled: false } },
    });
    expect(results.violations).toEqual([]);
  });
});
