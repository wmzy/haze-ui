import type { ReactNode } from 'react';

import type { HoverCardProps } from './HoverCard';

import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useControl } from 'react-use-control';

import ConfigProvider from '../ConfigProvider/ConfigProvider';
import {
  installNativePopover,
  removeNativePopover,
  showPopoverMock,
  ToggleEventPolyfill,
} from '../../utils/testing/popover-mock';

import HoverCard from './HoverCard';

function HoverCardHarness(
  props: Omit<Partial<HoverCardProps>, 'children' | 'open' | 'content'> & {
    content: ReactNode;
  } = { content: '' }
) {
  const [open, , openCtrl] = useControl(undefined, false);
  return (
    <>
      <HoverCard {...props} open={openCtrl}>
        <button>Hover me</button>
      </HoverCard>
      <output data-testid="open-state">{String(open)}</output>
    </>
  );
}

function triggerSpan() {
  return screen.getByRole('button', { name: 'Hover me' }).parentElement!;
}

function panel() {
  return document.getElementById(triggerSpan().getAttribute('aria-describedby')!)!;
}

function hover() {
  fireEvent.mouseOver(screen.getByRole('button', { name: 'Hover me' }));
}

function leave() {
  fireEvent.mouseOut(screen.getByRole('button', { name: 'Hover me' }));
}

function enterPanel() {
  fireEvent.mouseOver(panel());
}

function leavePanel() {
  fireEvent.mouseOut(panel());
}

function openState() {
  return screen.getByTestId('open-state').textContent;
}

describe('HoverCard', () => {
  it('renders trigger and card content', () => {
    render(
      <HoverCard content="Card body">
        <button>Hover me</button>
      </HoverCard>
    );
    expect(screen.getByRole('button', { name: 'Hover me' })).toBeInTheDocument();
    expect(panel()).toHaveTextContent('Card body');
  });

  it('links trigger to panel via aria-describedby', () => {
    render(
      <HoverCard content="Card body">
        <button>Hover me</button>
      </HoverCard>
    );
    expect(triggerSpan()).toHaveAttribute('aria-describedby', panel().id);
  });

  it('applies className to panel', () => {
    render(
      <HoverCard content="Card body" className="custom">
        <button>Hover me</button>
      </HoverCard>
    );
    expect(panel()).toHaveClass('custom');
  });

  it('opens after the hover delay', () => {
    vi.useFakeTimers();
    try {
      render(<HoverCardHarness content="Card" />);
      hover();
      expect(openState()).toBe('false');
      act(() => {
        vi.advanceTimersByTime(200);
      });
      expect(openState()).toBe('true');
    } finally {
      vi.useRealTimers();
    }
  });

  it('respects a custom openDelay', () => {
    vi.useFakeTimers();
    try {
      render(<HoverCardHarness content="Card" openDelay={300} />);
      hover();
      act(() => {
        vi.advanceTimersByTime(299);
      });
      expect(openState()).toBe('false');
      act(() => {
        vi.advanceTimersByTime(1);
      });
      expect(openState()).toBe('true');
    } finally {
      vi.useRealTimers();
    }
  });

  it('cancels a pending show when the pointer leaves before the delay', () => {
    vi.useFakeTimers();
    try {
      render(<HoverCardHarness content="Card" />);
      hover();
      act(() => {
        vi.advanceTimersByTime(100);
      });
      leave();
      act(() => {
        vi.advanceTimersByTime(1000);
      });
      expect(openState()).toBe('false');
    } finally {
      vi.useRealTimers();
    }
  });

  it('stays open when the pointer travels from the trigger into the panel', () => {
    vi.useFakeTimers();
    try {
      render(<HoverCardHarness content="Card" closeDelay={120} />);
      hover();
      act(() => {
        vi.advanceTimersByTime(200);
      });
      expect(openState()).toBe('true');
      leave();
      act(() => {
        vi.advanceTimersByTime(60);
      });
      enterPanel();
      act(() => {
        vi.advanceTimersByTime(1000);
      });
      expect(openState()).toBe('true');
    } finally {
      vi.useRealTimers();
    }
  });

  it('closes after the closeDelay once the pointer leaves the panel too', () => {
    vi.useFakeTimers();
    try {
      render(<HoverCardHarness content="Card" closeDelay={120} />);
      hover();
      act(() => {
        vi.advanceTimersByTime(200);
      });
      enterPanel();
      leavePanel();
      act(() => {
        vi.advanceTimersByTime(119);
      });
      expect(openState()).toBe('true');
      act(() => {
        vi.advanceTimersByTime(1);
      });
      expect(openState()).toBe('false');
    } finally {
      vi.useRealTimers();
    }
  });

  it('opens on trigger focus and closes on blur after the grace period', () => {
    vi.useFakeTimers();
    try {
      render(<HoverCardHarness content="Card" />);
      fireEvent.focus(screen.getByRole('button', { name: 'Hover me' }));
      act(() => {
        vi.advanceTimersByTime(200);
      });
      expect(openState()).toBe('true');
      fireEvent.blur(screen.getByRole('button', { name: 'Hover me' }));
      act(() => {
        vi.advanceTimersByTime(120);
      });
      expect(openState()).toBe('false');
    } finally {
      vi.useRealTimers();
    }
  });

  it('closes on Escape while open (fallback path)', () => {
    vi.useFakeTimers();
    try {
      render(<HoverCardHarness content="Card" />);
      hover();
      act(() => {
        vi.advanceTimersByTime(200);
      });
      expect(openState()).toBe('true');
      fireEvent.keyDown(document.body, { key: 'Escape' });
      expect(openState()).toBe('false');
    } finally {
      vi.useRealTimers();
    }
  });

  it('mirrors the animated lifecycle as data-state on the panel', () => {
    vi.useFakeTimers();
    try {
      render(<HoverCardHarness content="Card" />);
      expect(panel()).toHaveAttribute('data-state', 'closed');
      hover();
      act(() => {
        vi.advanceTimersByTime(200);
      });
      expect(panel()).toHaveAttribute('data-state', 'open');
      leave();
      act(() => {
        vi.advanceTimersByTime(120);
      });
      expect(panel()).toHaveAttribute('data-state', 'closed');
    } finally {
      vi.useRealTimers();
    }
  });

  it('has no axe violations', async () => {
    const { axe } = await import('jest-axe');
    render(
      <HoverCard content="Card body" open>
        <button>Hover me</button>
      </HoverCard>
    );
    const results = await axe(document.body, {
      rules: { region: { enabled: false } },
    });
    expect(results.violations).toEqual([]);
  });
});


describe('HoverCard (ConfigProvider delay precedence)', () => {
  it('uses the config delays when the props are omitted', () => {
    vi.useFakeTimers();
    try {
      render(
        <ConfigProvider defaults={{HoverCard: {openDelay: 320, closeDelay: 60}}}>
          <HoverCardHarness content="Card" />
        </ConfigProvider>
      );
      hover();
      act(() => {
        vi.advanceTimersByTime(319);
      });
      expect(openState()).toBe('false');
      act(() => {
        vi.advanceTimersByTime(1);
      });
      expect(openState()).toBe('true');
      leave();
      act(() => {
        vi.advanceTimersByTime(60);
      });
      expect(openState()).toBe('false');
    } finally {
      vi.useRealTimers();
    }
  });

  it('lets an explicit openDelay beat the config', () => {
    vi.useFakeTimers();
    try {
      render(
        <ConfigProvider defaults={{HoverCard: {openDelay: 320}}}>
          <HoverCardHarness content="Card" openDelay={80} />
        </ConfigProvider>
      );
      hover();
      act(() => {
        vi.advanceTimersByTime(80);
      });
      expect(openState()).toBe('true');
    } finally {
      vi.useRealTimers();
    }
  });

  it('lets an explicit closeDelay beat the config', () => {
    vi.useFakeTimers();
    try {
      render(
        <ConfigProvider defaults={{HoverCard: {openDelay: 0, closeDelay: 400}}}>
          <HoverCardHarness content="Card" closeDelay={150} />
        </ConfigProvider>
      );
      hover();
      act(() => {
        vi.advanceTimersByTime(0);
      });
      expect(openState()).toBe('true');
      leave();
      act(() => {
        vi.advanceTimersByTime(150);
      });
      expect(openState()).toBe('false');
    } finally {
      vi.useRealTimers();
    }
  });

  it('keeps the built-in delays when the config omits them', () => {
    vi.useFakeTimers();
    try {
      render(
        <ConfigProvider defaults={{Tooltip: {delay: 999}}}>
          <HoverCardHarness content="Card" />
        </ConfigProvider>
      );
      hover();
      act(() => {
        vi.advanceTimersByTime(199);
      });
      expect(openState()).toBe('false');
      act(() => {
        vi.advanceTimersByTime(1);
      });
      expect(openState()).toBe('true');
      leave();
      act(() => {
        vi.advanceTimersByTime(120);
      });
      expect(openState()).toBe('false');
    } finally {
      vi.useRealTimers();
    }
  });
});


describe('HoverCard (native popover API)', () => {
  beforeEach(() => {
    installNativePopover();
  });

  afterEach(() => {
    removeNativePopover();
    vi.restoreAllMocks();
  });

  it('renders the panel as a popover=auto element', () => {
    render(
      <HoverCard content="Card body">
        <button>Hover me</button>
      </HoverCard>
    );
    expect(panel()).toHaveAttribute('popover', 'auto');
  });

  it('drives showPopover from state on hover', () => {
    vi.useFakeTimers();
    try {
      render(
        <HoverCard content="Card body">
          <button>Hover me</button>
        </HoverCard>
      );
      hover();
      act(() => {
        vi.advanceTimersByTime(200);
      });
      expect(showPopoverMock).toHaveBeenCalledTimes(1);
      expect(panel()).toHaveAttribute('data-state', 'open');
    } finally {
      vi.useRealTimers();
    }
  });

  it('syncs a browser-side close (Escape/light dismiss) back to state', () => {
    vi.useFakeTimers();
    try {
      render(
        <HoverCard content="Card body">
          <button>Hover me</button>
        </HoverCard>
      );
      hover();
      act(() => {
        vi.advanceTimersByTime(200);
      });
      expect(panel()).toHaveAttribute('data-state', 'open');

      act(() => {
        panel().dispatchEvent(
          new ToggleEventPolyfill('toggle', { newState: 'closed' })
        );
      });
      expect(panel()).toHaveAttribute('data-state', 'closed');
    } finally {
      vi.useRealTimers();
    }
  });
});


describe('HoverCard (interactive)', () => {
  it('keeps the card open while the pointer rests inside the panel', () => {
    vi.useFakeTimers();
    try {
      render(
        <HoverCardHarness
          interactive
          content={<button type="button">Open profile</button>}
        />
      );
      hover();
      act(() => {
        vi.advanceTimersByTime(200);
      });
      expect(openState()).toBe('true');
      leave();
      enterPanel();
      act(() => {
        vi.advanceTimersByTime(1000);
      });
      expect(openState()).toBe('true');
    } finally {
      vi.useRealTimers();
    }
  });

  it('closes after the interactive grace (300ms) once the pointer leaves both', () => {
    vi.useFakeTimers();
    try {
      render(
        <HoverCardHarness
          interactive
          content={<button type="button">Open profile</button>}
        />
      );
      hover();
      act(() => {
        vi.advanceTimersByTime(200);
      });
      expect(openState()).toBe('true');
      leave();
      act(() => {
        vi.advanceTimersByTime(299);
      });
      expect(openState()).toBe('true');
      act(() => {
        vi.advanceTimersByTime(1);
      });
      expect(openState()).toBe('false');
    } finally {
      vi.useRealTimers();
    }
  });

  it('cancels the pending close when the pointer re-enters within the grace', () => {
    vi.useFakeTimers();
    try {
      render(
        <HoverCardHarness
          interactive
          content={<button type="button">Open profile</button>}
        />
      );
      hover();
      act(() => {
        vi.advanceTimersByTime(200);
      });
      leave();
      act(() => {
        vi.advanceTimersByTime(250);
      });
      enterPanel();
      act(() => {
        vi.advanceTimersByTime(1000);
      });
      expect(openState()).toBe('true');
    } finally {
      vi.useRealTimers();
    }
  });

  it('keeps the card open when focus moves from the trigger into it', () => {
    vi.useFakeTimers();
    try {
      render(
        <HoverCardHarness
          interactive
          content={<button type="button">Open profile</button>}
        />
      );
      const trigger = screen.getByRole('button', { name: 'Hover me' });
      const cardButton = screen.getByRole('button', { name: 'Open profile' });
      fireEvent.focus(trigger);
      act(() => {
        vi.advanceTimersByTime(200);
      });
      expect(openState()).toBe('true');
      fireEvent.blur(trigger, { relatedTarget: cardButton });
      act(() => {
        vi.advanceTimersByTime(1000);
      });
      expect(openState()).toBe('true');
    } finally {
      vi.useRealTimers();
    }
  });

  it('reaches the card button by Tab and keeps the card open', async () => {
    const user = userEvent.setup();
    render(
      <HoverCardHarness
        interactive
        content={<button type="button">Open profile</button>}
      />
    );
    await user.tab();
    await waitFor(() => expect(openState()).toBe('true'));
    await user.tab();
    expect(screen.getByRole('button', { name: 'Open profile' })).toHaveFocus();
    expect(openState()).toBe('true');
  });

  it('closes on Escape and returns focus to the trigger', async () => {
    const user = userEvent.setup();
    render(
      <HoverCardHarness
        interactive
        content={<button type="button">Open profile</button>}
      />
    );
    const trigger = screen.getByRole('button', { name: 'Hover me' });
    trigger.focus();
    await waitFor(() => expect(openState()).toBe('true'));
    const cardButton = screen.getByRole('button', { name: 'Open profile' });
    cardButton.focus();
    expect(cardButton).toHaveFocus();
    await user.keyboard('{Escape}');
    expect(openState()).toBe('false');
    expect(trigger).toHaveFocus();
  });

  it('does not close on pointer leave while focus rests inside the card', () => {
    vi.useFakeTimers();
    try {
      render(
        <HoverCardHarness
          interactive
          content={<button type="button">Open profile</button>}
        />
      );
      hover();
      act(() => {
        vi.advanceTimersByTime(200);
      });
      const cardButton = screen.getByRole('button', { name: 'Open profile' });
      cardButton.focus();
      leavePanel();
      act(() => {
        vi.advanceTimersByTime(1000);
      });
      expect(openState()).toBe('true');
      fireEvent.keyDown(cardButton, { key: 'Escape' });
      expect(openState()).toBe('false');
    } finally {
      vi.useRealTimers();
    }
  });

  it('closes on trigger blur after the plain grace when interactive is off', () => {
    vi.useFakeTimers();
    try {
      render(
        <HoverCardHarness content={<button type="button">Open profile</button>} />
      );
      const trigger = screen.getByRole('button', { name: 'Hover me' });
      fireEvent.focus(trigger);
      act(() => {
        vi.advanceTimersByTime(200);
      });
      expect(openState()).toBe('true');
      fireEvent.blur(trigger, {
        relatedTarget: screen.getByRole('button', { name: 'Open profile' }),
      });
      act(() => {
        vi.advanceTimersByTime(120);
      });
      expect(openState()).toBe('false');
    } finally {
      vi.useRealTimers();
    }
  });

  it('has no axe violations while open (interactive)', async () => {
    const { axe } = await import('jest-axe');
    render(
      <HoverCard
        interactive
        open
        content={<button type="button">Open profile</button>}
      >
        <button>Hover me</button>
      </HoverCard>
    );
    const results = await axe(document.body, {
      rules: { region: { enabled: false } },
    });
    expect(results.violations).toEqual([]);
  });
});
