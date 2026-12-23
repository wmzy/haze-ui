import { render, screen, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import ChatContainer from './ChatContainer';

function mockMetrics(el: HTMLElement, scrollHeight: number, clientHeight: number) {
  Object.defineProperty(el, 'scrollHeight', { value: scrollHeight, configurable: true });
  Object.defineProperty(el, 'clientHeight', { value: clientHeight, configurable: true });
}

async function flushMutations() {
  await act(async () => {
    await new Promise((resolve) => {
      if (typeof requestAnimationFrame === 'function') {
        requestAnimationFrame(() => resolve(undefined));
      } else {
        setTimeout(resolve, 0);
      }
    });
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
}

describe('ChatContainer', () => {
  it('renders children', () => {
    render(<ChatContainer><div>Message</div></ChatContainer>);
    expect(screen.getByText('Message')).toBeInTheDocument();
  });

  it('applies className', () => {
    const { container } = render(<ChatContainer className="custom">Content</ChatContainer>);
    expect(container.firstChild).toHaveClass('custom');
  });

  it('renders multiple children', () => {
    render(
      <ChatContainer>
        <div>Msg 1</div>
        <div>Msg 2</div>
        <div>Msg 3</div>
      </ChatContainer>,
    );
    expect(screen.getByText('Msg 1')).toBeInTheDocument();
    expect(screen.getByText('Msg 2')).toBeInTheDocument();
    expect(screen.getByText('Msg 3')).toBeInTheDocument();
  });

  describe('auto-scroll follow', () => {
    it('sticks to the bottom while the reader is parked there', async () => {
      const { container, rerender } = render(
        <ChatContainer>
          <div>Msg 1</div>
        </ChatContainer>,
      );
      const el = container.firstChild as HTMLElement;
      mockMetrics(el, 1000, 200);
      act(() => {
        el.scrollTop = 1000;
        el.dispatchEvent(new Event('scroll'));
      });

      rerender(
        <ChatContainer>
          <div>Msg 1</div>
          <div>Msg 2</div>
        </ChatContainer>,
      );
      await flushMutations();
      expect(el.scrollTop).toBe(1000);
      expect(screen.queryByRole('button')).not.toBeInTheDocument();
    });

    it('still follows within the 40px bottom threshold', async () => {
      const { container, rerender } = render(
        <ChatContainer>
          <div>Msg 1</div>
        </ChatContainer>,
      );
      const el = container.firstChild as HTMLElement;
      mockMetrics(el, 1000, 200);
      act(() => {
        el.scrollTop = 770;
        el.dispatchEvent(new Event('scroll'));
      });

      rerender(
        <ChatContainer>
          <div>Msg 1</div>
          <div>Msg 2</div>
        </ChatContainer>,
      );
      await flushMutations();
      expect(el.scrollTop).toBe(1000);
      expect(screen.queryByRole('button')).not.toBeInTheDocument();
    });

    it('pauses when the reader scrolls up and surfaces a jump pill', async () => {
      const user = userEvent.setup();
      const { container, rerender } = render(
        <ChatContainer>
          <div>Msg 1</div>
        </ChatContainer>,
      );
      const el = container.firstChild as HTMLElement;
      mockMetrics(el, 1000, 200);
      act(() => {
        el.scrollTop = 400;
        el.dispatchEvent(new Event('scroll'));
      });

      rerender(
        <ChatContainer>
          <div>Msg 1</div>
          <div>Msg 2</div>
        </ChatContainer>,
      );
      await flushMutations();
      expect(el.scrollTop).toBe(400);
      expect(screen.getByRole('button', { name: 'New messages' })).toBeInTheDocument();

      await user.click(screen.getByRole('button', { name: 'New messages' }));
      expect(el.scrollTop).toBe(1000);
      expect(screen.queryByRole('button')).not.toBeInTheDocument();
    });

    it('does not resurface the pill when the reader scrolls back on their own', async () => {
      const { container, rerender } = render(
        <ChatContainer>
          <div>Msg 1</div>
        </ChatContainer>,
      );
      const el = container.firstChild as HTMLElement;
      mockMetrics(el, 1000, 200);
      act(() => {
        el.scrollTop = 400;
        el.dispatchEvent(new Event('scroll'));
      });

      rerender(
        <ChatContainer>
          <div>Msg 1</div>
          <div>Msg 2</div>
        </ChatContainer>,
      );
      await flushMutations();
      expect(screen.getByRole('button', { name: 'New messages' })).toBeInTheDocument();

      act(() => {
        el.scrollTop = 1000;
        el.dispatchEvent(new Event('scroll'));
      });
      expect(screen.queryByRole('button')).not.toBeInTheDocument();
    });

    it('renders a custom unreadLabel', async () => {
      const { container, rerender } = render(
        <ChatContainer unreadLabel="Neue Nachrichten">
          <div>Msg 1</div>
        </ChatContainer>,
      );
      const el = container.firstChild as HTMLElement;
      mockMetrics(el, 1000, 200);
      act(() => {
        el.scrollTop = 400;
        el.dispatchEvent(new Event('scroll'));
      });

      rerender(
        <ChatContainer unreadLabel="Neue Nachrichten">
          <div>Msg 1</div>
          <div>Msg 2</div>
        </ChatContainer>,
      );
      await flushMutations();
      expect(screen.getByRole('button', { name: 'Neue Nachrichten' })).toBeInTheDocument();
    });

    it('manages no scroll and no pill when autoScroll is false', async () => {
      const { container, rerender } = render(
        <ChatContainer autoScroll={false}>
          <div>Msg 1</div>
        </ChatContainer>,
      );
      const el = container.firstChild as HTMLElement;
      mockMetrics(el, 1000, 200);

      rerender(
        <ChatContainer autoScroll={false}>
          <div>Msg 1</div>
          <div>Msg 2</div>
        </ChatContainer>,
      );
      await flushMutations();
      expect(el.scrollTop).toBe(0);
      expect(screen.queryByRole('button')).not.toBeInTheDocument();
    });

    it('forwards native props to the scroll element', () => {
      render(
        <ChatContainer aria-label='Conversation' data-testid='chat-scroll'>
          <div>Msg</div>
        </ChatContainer>,
      );
      expect(screen.getByRole('generic', { name: 'Conversation' })).toHaveAttribute(
        'data-testid',
        'chat-scroll',
      );
    });
  });

  it('has no axe violations', async () => {
    const { axe } = await import('jest-axe');
    render(
      <ChatContainer>
        <div>Msg 1</div>
        <div>Msg 2</div>
      </ChatContainer>
    );
    const results = await axe(document.body, {
      rules: { region: { enabled: false } },
    });
    expect(results.violations).toEqual([]);
  });
});

describe('ChatContainer — ResizeObserver and virtualized path', () => {
  it('observes content resizes when ResizeObserver is available', async () => {
    const callbacks: (() => void)[] = [];
    class MockResizeObserver {
      constructor(callback: () => void) {
        callbacks.push(callback);
      }
      observe() {
        /* test double */
      }
      disconnect() {
        /* test double */
      }
      unobserve() {
        /* test double */
      }
    }
    vi.stubGlobal('ResizeObserver', MockResizeObserver);

    try {
      const { container } = render(
        <ChatContainer>
          <div>Msg 1</div>
        </ChatContainer>
      );
      const el = container.firstChild as HTMLElement;
      mockMetrics(el, 1000, 200);
      await flushMutations();
      expect(callbacks.length).toBeGreaterThan(0);

      el.scrollTop = 800;
      act(() => {
        el.dispatchEvent(new Event('scroll'));
      });
      mockMetrics(el, 1400, 200);
      act(() => {
        callbacks[0]!();
      });
      await flushMutations();

      expect(el.scrollTop).toBe(1400);
      expect(screen.queryByRole('button')).not.toBeInTheDocument();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('renders only the visible window in virtualized mode and anchors at the bottom', () => {
    const items = Array.from({ length: 100 }, (_, index) => `message ${index}`);
    render(
      <ChatContainer
        virtualized={{
          items,
          height: 240,
          itemHeight: 40,
          overscan: 2,
          renderItem: (item, index) => <div key={index}>{item}</div>,
        }}
      />
    );

    expect(document.querySelector("[data-slot='virtual-list']")).toBeInTheDocument();
    expect(screen.getByText('message 99')).toBeInTheDocument();
    expect(screen.queryByText('message 0')).not.toBeInTheDocument();
    expect(document.querySelectorAll('[data-slot="item"]').length).toBeLessThan(20);
  });
});
