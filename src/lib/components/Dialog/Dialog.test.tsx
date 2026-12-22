import type { ReactNode } from 'react';

import type { DialogHandle } from './Dialog';

import { render, screen, act, fireEvent, waitFor } from '@testing-library/react';
import { createRef } from 'react';
import { useControl } from 'react-use-control';

import ConfigProvider from '../ConfigProvider/ConfigProvider';

import Dialog from './Dialog';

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

describe('Dialog', () => {
  it('renders a dialog element', () => {
    render(<Dialog>Content</Dialog>);
    expect(screen.getByRole('dialog', { hidden: true })).toBeInTheDocument();
  });

  it('renders children', () => {
    render(<Dialog open>Dialog body</Dialog>);
    expect(screen.getByText('Dialog body')).toBeInTheDocument();
  });

  it('applies className', () => {
    render(<Dialog className="custom">Content</Dialog>);
    expect(screen.getByRole('dialog', { hidden: true })).toHaveClass('custom');
  });

  it('reflects open state via data-state', () => {
    render(<Dialog open>Dialog body</Dialog>);
    expect(screen.getByRole('dialog')).toHaveAttribute('data-state', 'open');
  });

  it('calls onClose when dialog fires close event', () => {
    const onClose = vi.fn();
    render(<Dialog open onClose={onClose}>Content</Dialog>);
    const dialog = screen.getByRole('dialog');
    act(() => {
      dialog.dispatchEvent(new Event('close', { bubbles: false }));
    });
    expect(onClose).toHaveBeenCalled();
  });

  it('fires onClose exactly once when clicking the backdrop', async () => {
    const onClose = vi.fn();
    render(<Dialog open onClose={onClose}>Content</Dialog>);
    const dialog = screen.getByRole('dialog');
    act(() => {
      dialog.dispatchEvent(
        new MouseEvent('click', { bubbles: true })
      );
    });
    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
  });

  it('prevents native cancel and closes through the animated path on Esc', async () => {
    const onClose = vi.fn();
    render(<Dialog open onClose={onClose}>Content</Dialog>);
    const dialog = screen.getByRole<HTMLDialogElement>('dialog');
    const cancel = new Event('cancel', { cancelable: true });
    act(() => {
      dialog.dispatchEvent(cancel);
    });
    expect(cancel.defaultPrevented).toBe(true);
    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
  });

  it('fires onClose exactly once on programmatic close()', () => {
    const onClose = vi.fn();
    render(<Dialog open onClose={onClose}>Content</Dialog>);
    const dialog = screen.getByRole<HTMLDialogElement>('dialog');
    act(() => {
      dialog.close();
    });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('keeps the dialog open during the exit and closes it after it settles', async () => {
    const onClose = vi.fn();
    render(<Dialog open onClose={onClose}>Content</Dialog>);
    const dialog = screen.getByRole<HTMLDialogElement>('dialog');
    expect(dialog).toHaveAttribute('open');
    act(() => {
      fireEvent.click(dialog);
    });
    expect(dialog).toHaveAttribute('data-state', 'closed');
    expect(dialog).toHaveAttribute('open');
    await waitFor(() => expect(dialog).not.toHaveAttribute('open'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('labels the dialog via aria-labelledby when title is set', () => {
    render(
      <Dialog open title="Confirm action">
        Content
      </Dialog>
    );
    const heading = screen.getByRole('heading', { name: 'Confirm action' });
    expect(heading.tagName).toBe('H2');
    expect(screen.getByRole('dialog')).toHaveAttribute(
      'aria-labelledby',
      heading.id
    );
  });

  it('does not set aria-labelledby without a title', () => {
    render(<Dialog open>Content</Dialog>);
    expect(screen.getByRole('dialog')).not.toHaveAttribute('aria-labelledby');
  });

  it('moves initial focus into the dialog when opened', () => {
    function Harness() {
      const [, setOpen, openCtrl] = useControl(undefined, false);
      return (
        <>
          <button onClick={() => setOpen(true)}>Open dialog</button>
          <Dialog open={openCtrl}>
            <button type="button">Inner</button>
          </Dialog>
        </>
      );
    }
    render(<Harness />);
    act(() => {
      fireEvent.click(screen.getByText('Open dialog'));
    });
    expect(screen.getByText('Inner')).toHaveFocus();
  });

  it('restores focus to the opener when the dialog closes', () => {
    function Harness() {
      const [, setOpen, openCtrl] = useControl(undefined, false);
      return (
        <>
          <button onClick={() => setOpen(true)}>Open dialog</button>
          <Dialog open={openCtrl} onClose={() => setOpen(false)}>
            <button type="button">Inner</button>
          </Dialog>
        </>
      );
    }
    render(<Harness />);
    const opener = screen.getByText('Open dialog');
    opener.focus();
    act(() => {
      fireEvent.click(opener);
    });
    act(() => {
      screen.getByText('Inner').focus();
    });
    expect(screen.getByText('Inner')).toHaveFocus();
    const dialog = screen.getByRole('dialog');
    act(() => {
      dialog.dispatchEvent(new Event('close'));
    });
    expect(opener).toHaveFocus();
  });

  it('has no axe violations when open', async () => {
    const { axe } = await import('jest-axe');
    render(
      <Dialog open title="Confirm action">
        <p>Dialog body</p>
      </Dialog>
    );
    const results = await axe(document.body, {
      rules: { region: { enabled: false } },
    });
    expect(results.violations).toEqual([]);
  });
});

describe('Dialog keepMounted', () => {
  function Harness({ keepMounted = true, children }: { keepMounted?: boolean; children?: ReactNode }) {
    const [, setOpen, openCtrl] = useControl(undefined, false);
    return (
      <>
        <button onClick={() => setOpen(true)}>Open dialog</button>
        <Dialog open={openCtrl} keepMounted={keepMounted}>
          {children ?? <p>Dialog body</p>}
        </Dialog>
      </>
    );
  }

  it('renders dormant (hidden + inert) from the first frame when it starts closed', () => {
    render(<Harness />);
    const dialog = screen.getByRole<HTMLDialogElement>('dialog', {
      hidden: true,
    });
    expect(screen.getByText('Dialog body')).toBeInTheDocument();
    expect(dialog).toHaveAttribute('data-state', 'closed');
    expect(dialog).toHaveAttribute('hidden');
    expect(dialog).toHaveAttribute('inert');
  });

  it('applies hidden + inert after the exit settles and drops them on reopen', async () => {
    render(<Harness />);
    const opener = screen.getByText('Open dialog');
    act(() => {
      fireEvent.click(opener);
    });
    const dialog = screen.getByRole<HTMLDialogElement>('dialog');
    await waitFor(() => expect(dialog).toHaveAttribute('open'));
    expect(dialog).not.toHaveAttribute('hidden');

    act(() => {
      fireEvent.click(dialog);
    });
    expect(dialog).toHaveAttribute('data-state', 'closed');
    expect(dialog).toHaveAttribute('open');
    expect(dialog).not.toHaveAttribute('hidden');

    await waitFor(() => expect(dialog).not.toHaveAttribute('open'));
    expect(screen.getByText('Dialog body')).toBeInTheDocument();
    expect(dialog).toHaveAttribute('data-state', 'closed');
    expect(dialog).toHaveAttribute('hidden');
    expect(dialog).toHaveAttribute('inert');

    act(() => {
      fireEvent.click(opener);
    });
    await waitFor(() => expect(dialog).toHaveAttribute('open'));
    expect(dialog).toHaveAttribute('data-state', 'open');
    expect(dialog).not.toHaveAttribute('hidden');
    expect(dialog).not.toHaveAttribute('inert');
  });

  it('keeps draft input content across close and reopen', async () => {
    render(
      <Harness>
        <label>
          Draft
          <input data-testid='draft' />
        </label>
      </Harness>
    );
    const opener = screen.getByText('Open dialog');
    act(() => {
      fireEvent.click(opener);
    });
    const input = screen.getByTestId('draft');
    fireEvent.change(input, { target: { value: 'half-written' } });

    const dialog = screen.getByRole<HTMLDialogElement>('dialog');
    act(() => {
      fireEvent.click(dialog);
    });
    await waitFor(() => expect(dialog).toHaveAttribute('hidden'));
    expect(screen.getByTestId('draft')).toHaveValue('half-written');

    act(() => {
      fireEvent.click(opener);
    });
    await waitFor(() => expect(dialog).not.toHaveAttribute('hidden'));
    expect(screen.getByTestId('draft')).toHaveValue('half-written');
  });

  it('restores focus to the opener and leaves it outside the dormant panel', async () => {
    render(<Harness />);
    const opener = screen.getByText('Open dialog');
    opener.focus();
    act(() => {
      fireEvent.click(opener);
    });
    const dialog = screen.getByRole<HTMLDialogElement>('dialog');
    await waitFor(() => expect(dialog).toHaveAttribute('open'));

    act(() => {
      fireEvent.click(dialog);
    });
    await waitFor(() => expect(dialog).toHaveAttribute('hidden'));
    expect(opener).toHaveFocus();
    expect(dialog).toHaveAttribute('inert');
    expect(document.activeElement).not.toBe(dialog);
  });

  it('default (no keepMounted): the closed panel never carries hidden or inert', async () => {
    render(<Harness keepMounted={false} />);
    const opener = screen.getByText('Open dialog');
    act(() => {
      fireEvent.click(opener);
    });
    const dialog = screen.getByRole<HTMLDialogElement>('dialog');
    await waitFor(() => expect(dialog).toHaveAttribute('open'));

    act(() => {
      fireEvent.click(dialog);
    });
    await waitFor(() => expect(dialog).not.toHaveAttribute('open'));
    expect(dialog).not.toHaveAttribute('hidden');
    expect(dialog).not.toHaveAttribute('inert');
  });
});

describe('Dialog imperative handle', () => {
  it('opens and closes through the handle', async () => {
    const ref = createRef<DialogHandle>();
    render(
      <Dialog ref={ref}>
        <p>Dialog body</p>
      </Dialog>
    );
    const dialog = screen.getByRole('dialog', { hidden: true });
    expect(dialog).not.toHaveAttribute('open');

    act(() => ref.current!.open());
    expect(dialog).toHaveAttribute('open');
    expect(dialog).toHaveAttribute('data-state', 'open');

    act(() => ref.current!.close());
    expect(dialog).toHaveAttribute('data-state', 'closed');
    await waitFor(() => expect(dialog).not.toHaveAttribute('open'));
  });

  it('fires onClose exactly once when closed through the handle', async () => {
    const onClose = vi.fn();
    const ref = createRef<DialogHandle>();
    render(
      <Dialog ref={ref} open onClose={onClose}>
        <p>Dialog body</p>
      </Dialog>
    );
    act(() => ref.current!.close());
    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
  });

  it('drives a controlled open control through the handle', async () => {
    function Harness() {
      const [, setOpen, openCtrl] = useControl(undefined, false);
      const ref = createRef<DialogHandle>();
      return (
        <>
          <button onClick={() => setOpen(true)}>Open via control</button>
          <Dialog ref={ref} open={openCtrl}>
            <button type="button" onClick={() => ref.current!.close()}>
              Close via handle
            </button>
          </Dialog>
        </>
      );
    }
    render(<Harness />);
    const dialog = screen.getByRole('dialog', { hidden: true });

    act(() => {
      fireEvent.click(screen.getByText('Open via control'));
    });
    expect(dialog).toHaveAttribute('open');

    act(() => {
      fireEvent.click(screen.getByText('Close via handle'));
    });
    await waitFor(() => expect(dialog).not.toHaveAttribute('open'));
  });

  it('focuses the opener through focusTrigger() while open', () => {
    const ref = createRef<DialogHandle>();
    render(
      <>
        <button onClick={() => ref.current!.open()}>Open dialog</button>
        <Dialog ref={ref}>
          <button type="button">Inner</button>
        </Dialog>
      </>
    );
    const opener = screen.getByText('Open dialog');
    opener.focus();
    act(() => {
      fireEvent.click(opener);
    });
    expect(screen.getByText('Inner')).toHaveFocus();
    act(() => ref.current!.focusTrigger());
    expect(opener).toHaveFocus();
  });

  it('does not crash when handle methods run after unmount', () => {
    const ref = createRef<DialogHandle>();
    const { unmount } = render(
      <Dialog ref={ref} open>
        <p>Dialog body</p>
      </Dialog>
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

describe('Dialog view transitions', () => {
  it('wraps the open flip in startViewTransition and commits it synchronously', () => {
    const statesAfterUpdate: (string | undefined)[] = [];
    const spy = stubStartViewTransition(statesAfterUpdate);
    const ref = createRef<DialogHandle>();
    render(
      <Dialog ref={ref} viewTransition>
        <p>Dialog body</p>
      </Dialog>
    );
    const dialog = screen.getByRole('dialog', { hidden: true });
    expect(dialog).toHaveAttribute('data-state', 'closed');

    act(() => ref.current!.open());

    expect(spy).toHaveBeenCalledTimes(1);
    expect(statesAfterUpdate).toEqual(['open']);
    expect(dialog).toHaveAttribute('data-state', 'open');
  });

  it('wraps the close flip (backdrop click) without double transitions', async () => {
    const onClose = vi.fn();
    const spy = stubStartViewTransition([]);
    render(
      <Dialog open viewTransition onClose={onClose}>
        <p>Dialog body</p>
      </Dialog>
    );
    const dialog = screen.getByRole('dialog');
    act(() => {
      fireEvent.click(dialog);
    });
    expect(spy).toHaveBeenCalledTimes(1);
    expect(dialog).toHaveAttribute('data-state', 'closed');
    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(dialog).not.toHaveAttribute('open'));
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('wraps Esc and the imperative handle close the same way', async () => {
    const spy = stubStartViewTransition([]);
    const ref = createRef<DialogHandle>();
    render(
      <Dialog ref={ref} viewTransition>
        <p>Dialog body</p>
      </Dialog>
    );
    const dialog = screen.getByRole('dialog', { hidden: true });

    act(() => ref.current!.open());
    expect(spy).toHaveBeenCalledTimes(1);

    const cancel = new Event('cancel', { cancelable: true });
    act(() => {
      dialog.dispatchEvent(cancel);
    });
    expect(cancel.defaultPrevented).toBe(true);
    expect(spy).toHaveBeenCalledTimes(2);
    await waitFor(() => expect(dialog).not.toHaveAttribute('open'));

    act(() => ref.current!.open());
    expect(spy).toHaveBeenCalledTimes(3);
    act(() => ref.current!.close());
    expect(spy).toHaveBeenCalledTimes(4);
    await waitFor(() => expect(dialog).not.toHaveAttribute('open'));
  });

  it('does not start a view transition by default', () => {
    const statesAfterUpdate: (string | undefined)[] = [];
    const spy = stubStartViewTransition(statesAfterUpdate);
    render(<Dialog open>Content</Dialog>);
    const dialog = screen.getByRole('dialog');
    act(() => {
      fireEvent.click(dialog);
    });
    expect(spy).not.toHaveBeenCalled();
    expect(statesAfterUpdate).toEqual([]);
    expect(dialog).toHaveAttribute('data-state', 'closed');
  });

  it('skips startViewTransition under prefers-reduced-motion', async () => {
    const reducedMotion = installReducedMotionMedia();
    try {
      const spy = stubStartViewTransition([]);
      const ref = createRef<DialogHandle>();
      render(
        <Dialog ref={ref} viewTransition>
          <p>Dialog body</p>
        </Dialog>
      );
      const dialog = screen.getByRole('dialog', { hidden: true });

      act(() => reducedMotion.setMatches(true));
      act(() => ref.current!.open());
      expect(spy).not.toHaveBeenCalled();
      expect(dialog).toHaveAttribute('data-state', 'open');

      act(() => ref.current!.close());
      expect(spy).not.toHaveBeenCalled();
      await waitFor(() => expect(dialog).not.toHaveAttribute('open'));
    } finally {
      reducedMotion.uninstall();
    }
  });

  it('falls back to direct flips when the engine lacks startViewTransition', async () => {
    expect(typeof document.startViewTransition).not.toBe('function');
    const ref = createRef<DialogHandle>();
    render(
      <Dialog ref={ref} viewTransition>
        <p>Dialog body</p>
      </Dialog>
    );
    const dialog = screen.getByRole('dialog', { hidden: true });
    act(() => ref.current!.open());
    expect(dialog).toHaveAttribute('data-state', 'open');
    act(() => ref.current!.close());
    expect(dialog).toHaveAttribute('data-state', 'closed');
    await waitFor(() => expect(dialog).not.toHaveAttribute('open'));
  });
});

describe('Dialog classNames slots', () => {
  it('applies root to the dialog element and header to the title', () => {
    render(
      <Dialog
        title="Slot title"
        classNames={{ root: 'custom-root', header: 'custom-header' }}
      >
        Body
      </Dialog>
    );
    const dialog = screen.getByRole('dialog', { hidden: true });
    expect(dialog).toHaveClass('custom-root');
    expect(dialog.querySelector('h2')).toHaveClass('custom-header');
  });

  it('merges ConfigProvider Dialog.classNames under the prop, per key', () => {
    render(
      <ConfigProvider
        defaults={{
          Dialog: { classNames: { root: 'from-config', header: 'cfg-header' } },
        }}
      >
        <Dialog title="Slot title" open classNames={{ root: 'from-prop' }}>
          Body
        </Dialog>
      </ConfigProvider>
    );
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveClass('from-prop');
    expect(dialog).not.toHaveClass('from-config');
    expect(dialog.querySelector('h2')).toHaveClass('cfg-header');
  });

  it('keeps the class lists untouched when classNames is omitted', () => {
    render(<Dialog title="Slot title">Body</Dialog>);
    const dialog = screen.getByRole('dialog', { hidden: true });
    const header = dialog.querySelector('h2')!;
    for (const el of [dialog, header]) {
      expect(el.className).toBe(el.className.trim());
      expect(el.className).not.toContain('  ');
    }
  });
});
