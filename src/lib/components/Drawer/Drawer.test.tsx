import type { DrawerHandle } from './Drawer';

import { render, screen, act, fireEvent, waitFor } from '@testing-library/react';
import { createRef } from 'react';
import { useControl } from 'react-use-control';

import ConfigProvider from '../ConfigProvider/ConfigProvider';

import Drawer from './Drawer';

beforeEach(() => {
  HTMLDialogElement.prototype.showModal = vi.fn(function (
    this: HTMLDialogElement
  ) {
    this.setAttribute('open', '');
    this.querySelector<HTMLElement>(
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )?.focus();
  });
  HTMLDialogElement.prototype.close = vi.fn(function (
    this: HTMLDialogElement
  ) {
    this.removeAttribute('open');
    this.dispatchEvent(new Event('close'));
  });
});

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
});

describe('Drawer', () => {
  it('renders a dialog element', () => {
    render(<Drawer>Content</Drawer>);
    expect(screen.getByRole('dialog', { hidden: true })).toBeInTheDocument();
  });

  it('renders children', () => {
    render(<Drawer open>Drawer body</Drawer>);
    expect(screen.getByText('Drawer body')).toBeInTheDocument();
  });

  it('applies classNames content on the dialog element', () => {
    render(
      <Drawer open classNames={{ content: 'mine-content' }}>Body</Drawer>
    );
    expect(screen.getByRole('dialog')).toHaveClass('mine-content');
  });

  it('merges ConfigProvider Drawer.classNames under the prop, per key', () => {
    render(
      <ConfigProvider defaults={{ Drawer: { classNames: { content: 'from-config' } } }}>
        <Drawer open classNames={{ content: 'from-prop' }}>Body</Drawer>
      </ConfigProvider>
    );
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveClass('from-prop');
    expect(dialog).not.toHaveClass('from-config');
  });

  it('applies className', () => {
    render(<Drawer className="custom">Content</Drawer>);
    expect(screen.getByRole('dialog', { hidden: true })).toHaveClass('custom');
  });

  it('reflects open state via data-state', () => {
    render(<Drawer open>Drawer body</Drawer>);
    expect(screen.getByRole('dialog')).toHaveAttribute('data-state', 'open');
  });

  it('calls onClose when dialog fires close event', () => {
    const onClose = vi.fn();
    render(<Drawer open onClose={onClose}>Content</Drawer>);
    const dialog = screen.getByRole('dialog');
    act(() => {
      dialog.dispatchEvent(new Event('close', { bubbles: false }));
    });
    expect(onClose).toHaveBeenCalled();
  });

  it('closes when clicking backdrop', async () => {
    const onClose = vi.fn();
    render(<Drawer open onClose={onClose}>Content</Drawer>);
    const dialog = screen.getByRole('dialog');
    act(() => {
      dialog.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
  });

  it('prevents native cancel and closes through the animated path on Esc', async () => {
    const onClose = vi.fn();
    render(<Drawer open onClose={onClose}>Content</Drawer>);
    const drawer = screen.getByRole<HTMLDialogElement>('dialog');
    const cancel = new Event('cancel', { cancelable: true });
    act(() => {
      drawer.dispatchEvent(cancel);
    });
    expect(cancel.defaultPrevented).toBe(true);
    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
  });

  it('keeps the drawer open during the exit and closes it after it settles', async () => {
    const onClose = vi.fn();
    render(<Drawer open onClose={onClose}>Content</Drawer>);
    const drawer = screen.getByRole<HTMLDialogElement>('dialog');
    expect(drawer).toHaveAttribute('open');
    act(() => {
      fireEvent.click(drawer);
    });
    expect(drawer).toHaveAttribute('data-state', 'closed');
    expect(drawer).toHaveAttribute('open');
    await waitFor(() => expect(drawer).not.toHaveAttribute('open'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('moves initial focus into the drawer when opened', () => {
    function Harness() {
      const [, setOpen, openCtrl] = useControl(undefined, false);
      return (
        <>
          <button onClick={() => setOpen(true)}>Open drawer</button>
          <Drawer open={openCtrl}>
            <button type="button">Inner</button>
          </Drawer>
        </>
      );
    }
    render(<Harness />);
    act(() => {
      fireEvent.click(screen.getByText('Open drawer'));
    });
    expect(screen.getByText('Inner')).toHaveFocus();
  });

  it('restores focus to the opener when the drawer closes', () => {
    function Harness() {
      const [, setOpen, openCtrl] = useControl(undefined, false);
      return (
        <>
          <button onClick={() => setOpen(true)}>Open drawer</button>
          <Drawer open={openCtrl} onClose={() => setOpen(false)}>
            <button type="button">Inner</button>
          </Drawer>
        </>
      );
    }
    render(<Harness />);
    const opener = screen.getByText('Open drawer');
    opener.focus();
    act(() => {
      fireEvent.click(opener);
    });
    act(() => {
      screen.getByText('Inner').focus();
    });
    expect(screen.getByText('Inner')).toHaveFocus();
    const drawer = screen.getByRole('dialog');
    act(() => {
      drawer.dispatchEvent(new Event('close'));
    });
    expect(opener).toHaveFocus();
  });

  it('has no axe violations when open', async () => {
    const { axe } = await import('jest-axe');
    render(
      <Drawer open>
        <p>Drawer body</p>
      </Drawer>
    );
    const results = await axe(document.body, {
      rules: { region: { enabled: false } },
    });
    expect(results.violations).toEqual([]);
  });
});

describe('Drawer keepMounted', () => {
  function Harness({ keepMounted = true }: { keepMounted?: boolean }) {
    const [, setOpen, openCtrl] = useControl(undefined, false);
    return (
      <>
        <button onClick={() => setOpen(true)}>Open drawer</button>
        <Drawer open={openCtrl} keepMounted={keepMounted}>
          <label>
            Draft
            <input data-testid='draft' />
          </label>
        </Drawer>
      </>
    );
  }

  it('renders dormant (hidden + inert) from the first frame when it starts closed', () => {
    render(<Harness />);
    const drawer = screen.getByRole<HTMLDialogElement>('dialog', {
      hidden: true,
    });
    expect(screen.getByTestId('draft')).toBeInTheDocument();
    expect(drawer).toHaveAttribute('data-state', 'closed');
    expect(drawer).toHaveAttribute('hidden');
    expect(drawer).toHaveAttribute('inert');
  });

  it('applies hidden + inert after the exit settles and drops them on reopen', async () => {
    render(<Harness />);
    const opener = screen.getByText('Open drawer');
    act(() => {
      fireEvent.click(opener);
    });
    const drawer = screen.getByRole<HTMLDialogElement>('dialog');
    await waitFor(() => expect(drawer).toHaveAttribute('open'));
    expect(drawer).not.toHaveAttribute('hidden');

    act(() => {
      fireEvent.click(drawer);
    });
    expect(drawer).toHaveAttribute('data-state', 'closed');
    expect(drawer).toHaveAttribute('open');
    expect(drawer).not.toHaveAttribute('hidden');

    await waitFor(() => expect(drawer).not.toHaveAttribute('open'));
    expect(drawer).toHaveAttribute('data-state', 'closed');
    expect(drawer).toHaveAttribute('hidden');
    expect(drawer).toHaveAttribute('inert');

    act(() => {
      fireEvent.click(opener);
    });
    await waitFor(() => expect(drawer).toHaveAttribute('open'));
    expect(drawer).toHaveAttribute('data-state', 'open');
    expect(drawer).not.toHaveAttribute('hidden');
    expect(drawer).not.toHaveAttribute('inert');
  });

  it('keeps draft input content across close and reopen', async () => {
    render(<Harness />);
    const opener = screen.getByText('Open drawer');
    act(() => {
      fireEvent.click(opener);
    });
    fireEvent.change(screen.getByTestId('draft'), {
      target: { value: 'half-written' },
    });

    const drawer = screen.getByRole<HTMLDialogElement>('dialog');
    act(() => {
      fireEvent.click(drawer);
    });
    await waitFor(() => expect(drawer).toHaveAttribute('hidden'));
    expect(screen.getByTestId('draft')).toHaveValue('half-written');

    act(() => {
      fireEvent.click(opener);
    });
    await waitFor(() => expect(drawer).not.toHaveAttribute('hidden'));
    expect(screen.getByTestId('draft')).toHaveValue('half-written');
  });

  it('restores focus to the opener while the dormant panel is inert', async () => {
    render(<Harness />);
    const opener = screen.getByText('Open drawer');
    opener.focus();
    act(() => {
      fireEvent.click(opener);
    });
    const drawer = screen.getByRole<HTMLDialogElement>('dialog');
    await waitFor(() => expect(drawer).toHaveAttribute('open'));

    act(() => {
      fireEvent.click(drawer);
    });
    await waitFor(() => expect(drawer).toHaveAttribute('hidden'));
    expect(opener).toHaveFocus();
    expect(drawer).toHaveAttribute('inert');
  });

  it('default (no keepMounted): the closed panel never carries hidden or inert', async () => {
    render(<Harness keepMounted={false} />);
    const opener = screen.getByText('Open drawer');
    act(() => {
      fireEvent.click(opener);
    });
    const drawer = screen.getByRole<HTMLDialogElement>('dialog');
    await waitFor(() => expect(drawer).toHaveAttribute('open'));

    act(() => {
      fireEvent.click(drawer);
    });
    await waitFor(() => expect(drawer).not.toHaveAttribute('open'));
    expect(drawer).not.toHaveAttribute('hidden');
    expect(drawer).not.toHaveAttribute('inert');
  });
});

describe('Drawer imperative handle', () => {
  it('opens and closes through the handle', async () => {
    const ref = createRef<DrawerHandle>();
    render(
      <Drawer ref={ref}>
        <p>Drawer body</p>
      </Drawer>
    );
    const drawer = screen.getByRole('dialog', { hidden: true });
    expect(drawer).not.toHaveAttribute('open');

    act(() => ref.current!.open());
    expect(drawer).toHaveAttribute('open');
    expect(drawer).toHaveAttribute('data-state', 'open');

    act(() => ref.current!.close());
    expect(drawer).toHaveAttribute('data-state', 'closed');
    await waitFor(() => expect(drawer).not.toHaveAttribute('open'));
  });

  it('fires onClose exactly once when closed through the handle', async () => {
    const onClose = vi.fn();
    const ref = createRef<DrawerHandle>();
    render(
      <Drawer ref={ref} open onClose={onClose}>
        <p>Drawer body</p>
      </Drawer>
    );
    act(() => ref.current!.close());
    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
  });

  it('drives a controlled open control through the handle', async () => {
    function Harness() {
      const [, setOpen, openCtrl] = useControl(undefined, false);
      const ref = createRef<DrawerHandle>();
      return (
        <>
          <button onClick={() => setOpen(true)}>Open via control</button>
          <Drawer ref={ref} open={openCtrl}>
            <button type="button" onClick={() => ref.current!.close()}>
              Close via handle
            </button>
          </Drawer>
        </>
      );
    }
    render(<Harness />);
    const drawer = screen.getByRole('dialog', { hidden: true });

    act(() => {
      fireEvent.click(screen.getByText('Open via control'));
    });
    expect(drawer).toHaveAttribute('open');

    act(() => {
      fireEvent.click(screen.getByText('Close via handle'));
    });
    await waitFor(() => expect(drawer).not.toHaveAttribute('open'));
  });

  it('focuses the opener through focusTrigger() while open', () => {
    const ref = createRef<DrawerHandle>();
    render(
      <>
        <button onClick={() => ref.current!.open()}>Open drawer</button>
        <Drawer ref={ref}>
          <button type="button">Inner</button>
        </Drawer>
      </>
    );
    const opener = screen.getByText('Open drawer');
    opener.focus();
    act(() => {
      fireEvent.click(opener);
    });
    expect(screen.getByText('Inner')).toHaveFocus();
    act(() => ref.current!.focusTrigger());
    expect(opener).toHaveFocus();
  });

  it('does not crash when handle methods run after unmount', () => {
    const ref = createRef<DrawerHandle>();
    const { unmount } = render(
      <Drawer ref={ref} open>
        <p>Drawer body</p>
      </Drawer>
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

function stubStartViewTransition(statesAfterUpdate: (string | undefined)[]) {
  const spy = vi.fn((update: () => void) => {
    update();
    statesAfterUpdate.push(
      screen.getByRole('dialog', { hidden: true }).dataset.state
    );
    return {
      ready: Promise.resolve(),
      finished: Promise.resolve(),
    } as unknown as ViewTransition;
  });
  document.startViewTransition = spy;
  return spy;
}

describe('Drawer view transitions', () => {
  it('wraps the open flip in startViewTransition and commits it synchronously', () => {
    const statesAfterUpdate: (string | undefined)[] = [];
    const spy = stubStartViewTransition(statesAfterUpdate);
    const ref = createRef<DrawerHandle>();
    render(
      <Drawer ref={ref} viewTransition>
        <p>Drawer body</p>
      </Drawer>
    );
    const drawer = screen.getByRole('dialog', { hidden: true });
    expect(drawer).toHaveAttribute('data-state', 'closed');

    act(() => ref.current!.open());

    expect(spy).toHaveBeenCalledTimes(1);
    expect(statesAfterUpdate).toEqual(['open']);
    expect(drawer).toHaveAttribute('data-state', 'open');
  });

  it('wraps the close flip (backdrop click) without double transitions', async () => {
    const onClose = vi.fn();
    const spy = stubStartViewTransition([]);
    render(
      <Drawer open viewTransition onClose={onClose}>
        <p>Drawer body</p>
      </Drawer>
    );
    const drawer = screen.getByRole('dialog');
    act(() => {
      fireEvent.click(drawer);
    });
    expect(spy).toHaveBeenCalledTimes(1);
    expect(drawer).toHaveAttribute('data-state', 'closed');
    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(drawer).not.toHaveAttribute('open'));
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('wraps Esc and the imperative handle close the same way', async () => {
    const spy = stubStartViewTransition([]);
    const ref = createRef<DrawerHandle>();
    render(
      <Drawer ref={ref} viewTransition>
        <p>Drawer body</p>
      </Drawer>
    );
    const drawer = screen.getByRole('dialog', { hidden: true });

    act(() => ref.current!.open());
    expect(spy).toHaveBeenCalledTimes(1);

    const cancel = new Event('cancel', { cancelable: true });
    act(() => {
      drawer.dispatchEvent(cancel);
    });
    expect(cancel.defaultPrevented).toBe(true);
    expect(spy).toHaveBeenCalledTimes(2);
    await waitFor(() => expect(drawer).not.toHaveAttribute('open'));

    act(() => ref.current!.open());
    expect(spy).toHaveBeenCalledTimes(3);
    act(() => ref.current!.close());
    expect(spy).toHaveBeenCalledTimes(4);
    await waitFor(() => expect(drawer).not.toHaveAttribute('open'));
  });

  it('does not start a view transition by default', () => {
    const statesAfterUpdate: (string | undefined)[] = [];
    const spy = stubStartViewTransition(statesAfterUpdate);
    render(<Drawer open>Content</Drawer>);
    const drawer = screen.getByRole('dialog');
    act(() => {
      fireEvent.click(drawer);
    });
    expect(spy).not.toHaveBeenCalled();
    expect(statesAfterUpdate).toEqual([]);
    expect(drawer).toHaveAttribute('data-state', 'closed');
  });

  it('skips startViewTransition under prefers-reduced-motion', async () => {
    const reducedMotion = installReducedMotionMedia();
    try {
      const spy = stubStartViewTransition([]);
      const ref = createRef<DrawerHandle>();
      render(
        <Drawer ref={ref} viewTransition>
          <p>Drawer body</p>
        </Drawer>
      );
      const drawer = screen.getByRole('dialog', { hidden: true });

      act(() => reducedMotion.setMatches(true));
      act(() => ref.current!.open());
      expect(spy).not.toHaveBeenCalled();
      expect(drawer).toHaveAttribute('data-state', 'open');

      act(() => ref.current!.close());
      expect(spy).not.toHaveBeenCalled();
      await waitFor(() => expect(drawer).not.toHaveAttribute('open'));
    } finally {
      reducedMotion.uninstall();
    }
  });

  it('falls back to direct flips when the engine lacks startViewTransition', async () => {
    expect(typeof document.startViewTransition).not.toBe('function');
    const ref = createRef<DrawerHandle>();
    render(
      <Drawer ref={ref} viewTransition>
        <p>Drawer body</p>
      </Drawer>
    );
    const drawer = screen.getByRole('dialog', { hidden: true });
    act(() => ref.current!.open());
    expect(drawer).toHaveAttribute('data-state', 'open');
    act(() => ref.current!.close());
    expect(drawer).toHaveAttribute('data-state', 'closed');
    await waitFor(() => expect(drawer).not.toHaveAttribute('open'));
  });
});

describe('Drawer size presets', () => {
  function dialogClassSet() {
    const dialog = screen.getByRole('dialog');
    return new Set(
      (dialog.getAttribute('class') ?? '').split(/\s+/).filter(Boolean)
    );
  }

  it('keeps the default class set unchanged until a size is set', () => {
    const view = render(<Drawer open>Body</Drawer>);
    const base = dialogClassSet();
    view.rerender(<Drawer open size="md">Body</Drawer>);
    const withSize = dialogClassSet();
    const added = [...withSize].filter((c) => !base.has(c));
    expect(added).toHaveLength(1);
    expect([...base].filter((c) => !withSize.has(c))).toHaveLength(0);
  });

  it('swaps exactly one preset class when the size changes', () => {
    const view = render(<Drawer open size="sm">Body</Drawer>);
    const sm = dialogClassSet();
    view.rerender(<Drawer open size="lg">Body</Drawer>);
    const lg = dialogClassSet();
    expect([...lg].filter((c) => !sm.has(c))).toHaveLength(1);
    expect([...sm].filter((c) => !lg.has(c))).toHaveLength(1);
  });

  it('composes the preset with every placement', () => {
    for (const placement of ['left', 'right', 'top', 'bottom'] as const) {
      const view = render(
        <Drawer open placement={placement}>
          Body
        </Drawer>
      );
      const base = dialogClassSet();
      view.rerender(
        <Drawer open placement={placement} size="lg">
          Body
        </Drawer>
      );
      const withSize = dialogClassSet();
      const added = [...withSize].filter((c) => !base.has(c));
      expect(added).toHaveLength(1);
      view.unmount();
    }
  });

  it('keeps the preset alongside className and the content slot', () => {
    render(
      <Drawer open size="sm" className="custom" classNames={{ content: 'slot' }}>
        Body
      </Drawer>
    );
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveClass('custom');
    expect(dialog).toHaveClass('slot');
    const linariaClasses = [...dialogClassSet()].filter(
      (c) => c !== 'custom' && c !== 'slot'
    );
    expect(linariaClasses).toHaveLength(5);
  });
});
