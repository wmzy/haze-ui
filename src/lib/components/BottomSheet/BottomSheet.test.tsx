import type { BottomSheetHandle } from './BottomSheet';

import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { useControl } from 'react-use-control';

import BottomSheet from './BottomSheet';

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

function installReducedMotionMedia() {
  const listeners = new Set<() => void>();
  let matches = false;

  window.matchMedia = ((query: string) => {
    if (query !== REDUCED_MOTION_QUERY) throw new Error(`unexpected query: ${query}`);
    return {
      matches,
      media: query,
      onchange: null,
      addEventListener: (type: string, listener: () => void) => {
        if (type === 'change') listeners.add(listener);
      },
      removeEventListener: (type: string, listener: () => void) => {
        if (type === 'change') listeners.delete(listener);
      },
      addListener: (listener: () => void) => listeners.add(listener),
      removeListener: (listener: () => void) => listeners.delete(listener),
      dispatchEvent: () => true,
    } as unknown as MediaQueryList;
  });

  return {
    setMatches(next: boolean) {
      matches = next;
      for (const listener of [...listeners]) listener();
    },
    uninstall() {
      Reflect.deleteProperty(window, 'matchMedia');
    },
  };
}

beforeEach(() => {
  installReducedMotionMedia();
});

afterEach(() => {
  Reflect.deleteProperty(window, 'matchMedia');
  Reflect.deleteProperty(document, 'startViewTransition');
  Reflect.deleteProperty(window, 'visualViewport');
});

describe('BottomSheet', () => {
  it('renders when open', () => {
    render(<BottomSheet open>Content</BottomSheet>);
    expect(screen.getByText('Content')).toBeInTheDocument();
  });

  it('does not render when closed', () => {
    render(<BottomSheet>Content</BottomSheet>);
    expect(screen.queryByText('Content')).not.toBeInTheDocument();
  });

  it('applies className', () => {
    const { container } = render(<BottomSheet open className="custom">Content</BottomSheet>);
    expect(container.firstChild).toHaveClass('custom');
  });

  it('has dialog role with aria-modal', () => {
    render(<BottomSheet open aria-label="Actions">Content</BottomSheet>);
    expect(screen.getByRole('dialog', { name: 'Actions' })).toHaveAttribute(
      'aria-modal',
      'true'
    );
  });

  it('closes on overlay click after the exit settles', async () => {
    const user = userEvent.setup();
    render(<BottomSheet open>Content</BottomSheet>);
    const overlay = screen.getByText('Content').closest('[class]')?.parentElement;
    if (overlay) await user.click(overlay);
    await waitFor(() =>
      expect(screen.queryByText('Content')).not.toBeInTheDocument()
    );
  });

  it('does not close on content click', async () => {
    const user = userEvent.setup();
    render(<BottomSheet open>Content</BottomSheet>);
    await user.click(screen.getByText('Content'));
    expect(screen.getByText('Content')).toBeInTheDocument();
  });

  it('closes on Escape', async () => {
    const onClose = vi.fn();
    render(
      <BottomSheet open onClose={onClose}>
        <p>Content</p>
      </BottomSheet>
    );
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
    await waitFor(() =>
      expect(screen.queryByText('Content')).not.toBeInTheDocument()
    );
  });

  it('moves initial focus into the sheet when opened', () => {
    render(
      <BottomSheet open>
        <button type="button">Sheet action</button>
      </BottomSheet>
    );
    expect(screen.getByText('Sheet action')).toHaveFocus();
  });

  it('restores focus to the opener when closed', async () => {
    function Harness() {
      const [, setOpen, openCtrl] = useControl(undefined, false);
      return (
        <>
          <button onClick={() => setOpen(true)}>Open sheet</button>
          <BottomSheet open={openCtrl} onClose={() => setOpen(false)}>
            <button type="button">Sheet action</button>
          </BottomSheet>
        </>
      );
    }
    const user = userEvent.setup();
    render(<Harness />);
    const opener = screen.getByText('Open sheet');
    await user.click(opener);
    expect(screen.getByText('Sheet action')).toHaveFocus();
    await user.click(screen.getByRole('dialog').parentElement!);
    expect(opener).toHaveFocus();
    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    );
  });

  it('traps Tab focus within the sheet', () => {
    render(
      <BottomSheet open>
        <button type="button">First</button>
        <button type="button">Last</button>
      </BottomSheet>
    );
    const first = screen.getByText('First');
    const last = screen.getByText('Last');
    last.focus();
    fireEvent.keyDown(document, { key: 'Tab' });
    expect(first).toHaveFocus();
    fireEvent.keyDown(document, { key: 'Tab', shiftKey: true });
    expect(last).toHaveFocus();
  });

  it('has no axe violations when open', async () => {
    const { axe } = await import('jest-axe');
    render(
      <BottomSheet open aria-label="Actions">
        <h2>Sheet title</h2>
        <p>Sheet content</p>
      </BottomSheet>
    );
    const results = await axe(document.body, {
      rules: { region: { enabled: false } },
    });
    expect(results.violations).toEqual([]);
  });
});

describe('BottomSheet imperative handle', () => {
  it('opens and closes through the handle', async () => {
    const ref = createRef<BottomSheetHandle>();
    render(
      <BottomSheet ref={ref}>
        <p>Sheet content</p>
      </BottomSheet>
    );
    expect(screen.queryByText('Sheet content')).not.toBeInTheDocument();

    act(() => ref.current!.open());
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    act(() => ref.current!.close());
    await waitFor(() =>
      expect(screen.queryByText('Sheet content')).not.toBeInTheDocument()
    );
  });

  it('fires onClose exactly once when closed through the handle', async () => {
    const onClose = vi.fn();
    const ref = createRef<BottomSheetHandle>();
    render(
      <BottomSheet ref={ref} open onClose={onClose}>
        <p>Sheet content</p>
      </BottomSheet>
    );
    act(() => ref.current!.close());
    expect(onClose).toHaveBeenCalledTimes(1);
    await waitFor(() =>
      expect(screen.queryByText('Sheet content')).not.toBeInTheDocument()
    );
  });

  it('drives a controlled open control through the handle', async () => {
    function Harness() {
      const [, setOpen, openCtrl] = useControl(undefined, false);
      const ref = createRef<BottomSheetHandle>();
      return (
        <>
          <button onClick={() => setOpen(true)}>Open via control</button>
          <BottomSheet ref={ref} open={openCtrl}>
            <button type="button" onClick={() => ref.current!.close()}>
              Close via handle
            </button>
          </BottomSheet>
        </>
      );
    }
    render(<Harness />);

    act(() => {
      fireEvent.click(screen.getByText('Open via control'));
    });
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    act(() => {
      fireEvent.click(screen.getByText('Close via handle'));
    });
    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    );
  });

  it('focuses the opener through focusTrigger() while open', async () => {
    const ref = createRef<BottomSheetHandle>();
    const user = userEvent.setup();
    render(
      <>
        <button onClick={() => ref.current!.open()}>Open sheet</button>
        <BottomSheet ref={ref}>
          <button type="button">Sheet action</button>
        </BottomSheet>
      </>
    );
    const opener = screen.getByText('Open sheet');
    await user.click(opener);
    expect(screen.getByText('Sheet action')).toHaveFocus();
    act(() => ref.current!.focusTrigger());
    expect(opener).toHaveFocus();
  });

  it('does not crash when handle methods run after unmount', () => {
    const ref = createRef<BottomSheetHandle>();
    const { unmount } = render(
      <BottomSheet ref={ref} open>
        <p>Sheet content</p>
      </BottomSheet>
    );
    const handle = ref.current!;
    unmount();
    expect(() => {
      handle.open();
      handle.close();
      handle.focusTrigger();
    }).not.toThrow();
  });
});

function stubStartViewTransition(mountedAfterUpdate: boolean[]) {
  const spy = vi.fn((update: () => void) => {
    update();
    mountedAfterUpdate.push(screen.queryByRole('dialog') !== null);
    return {
      ready: Promise.resolve(),
      finished: Promise.resolve(),
    } as unknown as ViewTransition;
  });
  document.startViewTransition = spy;
  return spy;
}

describe('BottomSheet view transitions', () => {
  it('wraps the open flip in startViewTransition and commits it synchronously', () => {
    const mountedAfterUpdate: boolean[] = [];
    const spy = stubStartViewTransition(mountedAfterUpdate);
    const ref = createRef<BottomSheetHandle>();
    render(
      <BottomSheet ref={ref} viewTransition>
        <p>Sheet content</p>
      </BottomSheet>
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    act(() => ref.current!.open());

    expect(spy).toHaveBeenCalledTimes(1);
    expect(mountedAfterUpdate).toEqual([true]);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('wraps the close flip (overlay click) and fires onClose exactly once', async () => {
    const onClose = vi.fn();
    const spy = stubStartViewTransition([]);
    render(
      <BottomSheet open viewTransition onClose={onClose}>
        <p>Sheet content</p>
      </BottomSheet>
    );
    act(() => {
      fireEvent.click(screen.getByRole('dialog').parentElement!);
    });
    expect(spy).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(1);
    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    );
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('wraps Escape and the imperative handle close the same way', async () => {
    const spy = stubStartViewTransition([]);
    const ref = createRef<BottomSheetHandle>();
    render(
      <BottomSheet ref={ref} viewTransition>
        <p>Sheet content</p>
      </BottomSheet>
    );

    act(() => ref.current!.open());
    expect(spy).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });
    expect(spy).toHaveBeenCalledTimes(2);
    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    );

    act(() => ref.current!.open());
    expect(spy).toHaveBeenCalledTimes(3);
    act(() => ref.current!.close());
    expect(spy).toHaveBeenCalledTimes(4);
    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    );
  });

  it('does not start a view transition by default', () => {
    const mountedAfterUpdate: boolean[] = [];
    const spy = stubStartViewTransition(mountedAfterUpdate);
    render(<BottomSheet open>Content</BottomSheet>);
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });
    expect(spy).not.toHaveBeenCalled();
    expect(mountedAfterUpdate).toEqual([]);
  });

  it('skips startViewTransition under prefers-reduced-motion', async () => {
    const reducedMotion = installReducedMotionMedia();
    try {
      const spy = stubStartViewTransition([]);
      const ref = createRef<BottomSheetHandle>();
      render(
        <BottomSheet ref={ref} viewTransition>
          <p>Sheet content</p>
        </BottomSheet>
      );

      act(() => reducedMotion.setMatches(true));
      act(() => ref.current!.open());
      expect(spy).not.toHaveBeenCalled();
      expect(screen.getByRole('dialog')).toBeInTheDocument();

      act(() => ref.current!.close());
      expect(spy).not.toHaveBeenCalled();
      await waitFor(() =>
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
      );
    } finally {
      reducedMotion.uninstall();
    }
  });

  it('falls back to direct flips when the engine lacks startViewTransition', async () => {
    expect(typeof document.startViewTransition).not.toBe('function');
    const ref = createRef<BottomSheetHandle>();
    render(
      <BottomSheet ref={ref} viewTransition>
        <p>Sheet content</p>
      </BottomSheet>
    );
    act(() => ref.current!.open());
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    act(() => ref.current!.close());
    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    );
  });
});

function mockSheetHeight(sheet: HTMLElement, height: number) {
  sheet.getBoundingClientRect = () =>
    ({ width: 320, height, top: 0, left: 0, right: 320, bottom: height, x: 0, y: 0, toJSON: () => ({}) });
}

describe('BottomSheet swipe-to-dismiss', () => {
  it('follows the drag and closes through the shared exit past the threshold', async () => {
    const onClose = vi.fn();
    render(
      <BottomSheet open swipeToDismiss onClose={onClose}>
        <p>Sheet content</p>
      </BottomSheet>
    );
    const sheet = screen.getByRole('dialog');
    mockSheetHeight(sheet, 400);

    fireEvent.pointerDown(sheet, { pointerId: 1, clientY: 100, button: 0 });
    fireEvent.pointerMove(sheet, { pointerId: 1, clientY: 150 });
    expect(sheet.style.transform).toBe('translateY(50px)');
    fireEvent.pointerUp(sheet, { pointerId: 1, clientY: 300 });

    expect(onClose).toHaveBeenCalledTimes(1);
    await waitFor(() =>
      expect(screen.queryByText('Sheet content')).not.toBeInTheDocument()
    );
  });

  it('springs back below the threshold instead of closing', () => {
    const onClose = vi.fn();
    render(
      <BottomSheet open swipeToDismiss onClose={onClose}>
        <p>Sheet content</p>
      </BottomSheet>
    );
    const sheet = screen.getByRole('dialog');
    mockSheetHeight(sheet, 400);

    fireEvent.pointerDown(sheet, { pointerId: 1, clientY: 100, button: 0 });
    fireEvent.pointerMove(sheet, { pointerId: 1, clientY: 140 });
    expect(sheet.style.transform).toBe('translateY(40px)');
    fireEvent.pointerUp(sheet, { pointerId: 1, clientY: 140 });

    expect(sheet.style.transform).toBe('');
    expect(sheet.style.transition).toBe(
      'transform var(--haze-duration-fast) var(--haze-ease)'
    );
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByText('Sheet content')).toBeInTheDocument();
  });

  it('lets native scrolling win until every scroller is back at the top', () => {
    const onClose = vi.fn();
    render(
      <BottomSheet open swipeToDismiss onClose={onClose}>
        <div data-testid="scroller" style={{ overflowY: 'auto' }}>
          <p style={{ height: 600 }}>Tall content</p>
        </div>
      </BottomSheet>
    );
    const sheet = screen.getByRole('dialog');
    const scroller = screen.getByTestId('scroller');
    mockSheetHeight(sheet, 400);

    scroller.scrollTop = 60;
    fireEvent.pointerDown(scroller, { pointerId: 1, clientY: 100, button: 0 });
    fireEvent.pointerMove(scroller, { pointerId: 1, clientY: 300 });
    expect(sheet.style.transform).toBe('');
    fireEvent.pointerUp(scroller, { pointerId: 1, clientY: 300 });
    expect(onClose).not.toHaveBeenCalled();

    fireEvent.pointerDown(sheet, { pointerId: 2, clientY: 100, button: 0 });
    sheet.scrollTop = 40;
    fireEvent.pointerMove(sheet, { pointerId: 2, clientY: 300 });
    fireEvent.pointerUp(sheet, { pointerId: 2, clientY: 300 });
    expect(sheet.style.transform).toBe('');
    expect(onClose).not.toHaveBeenCalled();

    sheet.scrollTop = 0;
    fireEvent.pointerDown(sheet, { pointerId: 3, clientY: 100, button: 0 });
    fireEvent.pointerMove(sheet, { pointerId: 3, clientY: 300 });
    fireEvent.pointerUp(sheet, { pointerId: 3, clientY: 300 });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('ignores upward drags', () => {
    render(
      <BottomSheet open swipeToDismiss>
        <p>Sheet content</p>
      </BottomSheet>
    );
    const sheet = screen.getByRole('dialog');
    mockSheetHeight(sheet, 400);
    fireEvent.pointerDown(sheet, { pointerId: 1, clientY: 300, button: 0 });
    fireEvent.pointerMove(sheet, { pointerId: 1, clientY: 100 });
    fireEvent.pointerUp(sheet, { pointerId: 1, clientY: 100 });
    expect(sheet.style.transform).toBe('');
    expect(screen.getByText('Sheet content')).toBeInTheDocument();
  });

  it('springs back on pointercancel without closing', () => {
    const onClose = vi.fn();
    render(
      <BottomSheet open swipeToDismiss onClose={onClose}>
        <p>Sheet content</p>
      </BottomSheet>
    );
    const sheet = screen.getByRole('dialog');
    mockSheetHeight(sheet, 400);
    fireEvent.pointerDown(sheet, { pointerId: 1, clientY: 100, button: 0 });
    fireEvent.pointerMove(sheet, { pointerId: 1, clientY: 400 });
    expect(sheet.style.transform).toBe('translateY(300px)');
    fireEvent(
      sheet,
      new PointerEvent('pointercancel', { bubbles: true, pointerId: 1 })
    );
    expect(sheet.style.transform).toBe('');
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByText('Sheet content')).toBeInTheDocument();
  });

  it('stays inert without swipeToDismiss (no listeners, no behavior)', () => {
    const onClose = vi.fn();
    render(
      <BottomSheet open onClose={onClose}>
        <p>Sheet content</p>
      </BottomSheet>
    );
    const sheet = screen.getByRole('dialog');
    mockSheetHeight(sheet, 400);
    fireEvent.pointerDown(sheet, { pointerId: 1, clientY: 100, button: 0 });
    fireEvent.pointerMove(sheet, { pointerId: 1, clientY: 400 });
    fireEvent.pointerUp(sheet, { pointerId: 1, clientY: 400 });
    expect(sheet.style.transform).toBe('');
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByText('Sheet content')).toBeInTheDocument();
  });
});

function installVisualViewport(initial: { height: number; offsetTop?: number }) {
  const listeners = {
    resize: new Set<() => void>(),
    scroll: new Set<() => void>(),
  };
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
    addEventListener: (type: string, listener: () => void) => {
      if (type === 'resize' || type === 'scroll') listeners[type].add(listener);
    },
    removeEventListener: (type: string, listener: () => void) => {
      if (type === 'resize' || type === 'scroll') listeners[type].delete(listener);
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
  };
}

describe('BottomSheet virtual keyboard', () => {
  it('lifts the sheet above the keyboard when an input gets focus', () => {
    const keyboard = installVisualViewport({ height: window.innerHeight });
    render(
      <BottomSheet open virtualKeyboard>
        <input aria-label="Name" />
      </BottomSheet>
    );
    const sheet = screen.getByRole('dialog');

    expect(sheet.style.maxHeight).toContain('80dvh');
    expect(sheet.style.maxHeight).toMatch(/100dvh [+-] 0px/);
    expect(sheet.style.transform).toBe('');

    fireEvent.focus(screen.getByLabelText('Name'));
    const inset = window.innerHeight - 400;
    act(() => keyboard.resize(400));

    expect(sheet.style.getPropertyValue('--haze-sheet-kb-inset')).toBe(
      `${inset}px`
    );
    expect(sheet.style.maxHeight).toContain(`100dvh - ${inset}px`);
    expect(sheet.style.transform).toBe(`translateY(-${inset}px)`);

    act(() => keyboard.resize(window.innerHeight));
    expect(sheet.style.getPropertyValue('--haze-sheet-kb-inset')).toBe('0px');
    expect(sheet.style.transform).toBe('');
  });

  it('accounts for visualViewport.offsetTop when the keyboard pushes the viewport', () => {
    const keyboard = installVisualViewport({ height: window.innerHeight });
    render(
      <BottomSheet open virtualKeyboard>
        <p>Sheet content</p>
      </BottomSheet>
    );
    const sheet = screen.getByRole('dialog');
    act(() => keyboard.resize(500));
    act(() => keyboard.pushBy(100));
    expect(sheet.style.transform).toBe(
      `translateY(-${window.innerHeight - 500 - 100}px)`
    );
  });

  it('degrades to the dvh baseline when visualViewport is missing', () => {
    render(
      <BottomSheet open virtualKeyboard>
        <p>Sheet content</p>
      </BottomSheet>
    );
    const sheet = screen.getByRole('dialog');
    expect(sheet.style.maxHeight).toContain('80dvh');
    expect(sheet.style.maxHeight).toMatch(/100dvh [+-] 0px/);
    expect(sheet.style.transform).toBe('');
    expect(screen.getByText('Sheet content')).toBeInTheDocument();
  });

  it('stops listening once the sheet is dismissed', async () => {
    const keyboard = installVisualViewport({ height: window.innerHeight });
    const onClose = vi.fn();
    render(
      <BottomSheet open virtualKeyboard swipeToDismiss onClose={onClose}>
        <p>Sheet content</p>
      </BottomSheet>
    );
    const sheet = screen.getByRole('dialog');
    expect(keyboard.listenerCount()).toBe(2);

    fireEvent.keyDown(sheet, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    );
    expect(keyboard.listenerCount()).toBe(0);

    expect(() => act(() => keyboard.resize(300))).not.toThrow();
  });

  it('composes the drag offset with the keyboard inset', () => {
    const keyboard = installVisualViewport({ height: window.innerHeight });
    const onClose = vi.fn();
    render(
      <BottomSheet open virtualKeyboard swipeToDismiss onClose={onClose}>
        <p>Sheet content</p>
      </BottomSheet>
    );
    const sheet = screen.getByRole('dialog');
    const inset = window.innerHeight - 400;
    act(() => keyboard.resize(400));
    mockSheetHeight(sheet, 400);

    fireEvent.pointerDown(sheet, { pointerId: 1, clientY: 100, button: 0 });
    fireEvent.pointerMove(sheet, { pointerId: 1, clientY: 140 });
    expect(sheet.style.transform).toBe(`translateY(${40 - inset}px)`);
    fireEvent.pointerUp(sheet, { pointerId: 1, clientY: 140 });
    expect(sheet.style.transform).toBe(`translateY(-${inset}px)`);
    expect(onClose).not.toHaveBeenCalled();
  });

  it('has no axe violations with gestures and keyboard awareness enabled', async () => {
    const { axe } = await import('jest-axe');
    render(
      <BottomSheet open swipeToDismiss virtualKeyboard aria-label="Actions">
        <h2>Sheet title</h2>
        <input aria-label="Name" />
        <button type="button">Sheet action</button>
      </BottomSheet>
    );
    const results = await axe(document.body, {
      rules: { region: { enabled: false } },
    });
    expect(results.violations).toEqual([]);
  });
});
