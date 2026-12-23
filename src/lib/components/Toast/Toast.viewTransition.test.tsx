import { act, render, screen, waitFor } from '@testing-library/react';

import ToastContainer from './ToastContainer';
import { toast } from './toast-channel';

afterEach(() => {
  act(() => {
    toast.dismiss();
  });
  Reflect.deleteProperty(document, 'startViewTransition');
});

describe('ToastContainer view transitions', () => {
  it('wraps toast additions and removals with per-toast transition names', async () => {
    const spy = vi.fn((update: () => void) => {
      update();
      return {
        ready: Promise.resolve(),
        finished: Promise.resolve(),
      } as unknown as ViewTransition;
    });
    document.startViewTransition = spy;

    render(<ToastContainer viewTransition>{null}</ToastContainer>);
    act(() => {
      toast('Saved', { duration: 0 });
    });

    expect(spy).toHaveBeenCalledTimes(1);
    const item = await screen.findByText('Saved');
    const toastEl = item.closest<HTMLElement>('[data-slot="toast"]')!;
    expect(toastEl.style.viewTransitionName).toMatch(/^haze-toast-/);

    act(() => {
      toast.dismiss();
    });
    expect(spy).toHaveBeenCalledTimes(2);
    await waitFor(() =>
      expect(screen.queryByText('Saved')).not.toBeInTheDocument()
    );
  });

  it('leaves toast state changes direct when viewTransition is off', () => {
    const spy = vi.fn();
    document.startViewTransition = spy;
    render(<ToastContainer>{null}</ToastContainer>);
    act(() => {
      toast('Plain', { duration: 0 });
    });
    expect(spy).not.toHaveBeenCalled();
  });
});
