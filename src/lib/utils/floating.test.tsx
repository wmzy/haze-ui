import type { CollisionStrategy } from './collision';

import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useRef, useState } from 'react';

import {
  FloatingPanel,
  floatingHidden,
  placeFloatingPanel,
  useFloating,
  type FloatingPlacement,
} from './floating';



class ToggleEventPolyfill extends Event {
  newState: string;
  constructor(type: string, init: {newState: string}) {
    super(type);
    this.newState = init.newState;
  }
}

const showPopoverMock = vi.fn(function (this: HTMLElement) {
  this.setAttribute('data-popover-open', '');
  this.dispatchEvent(new ToggleEventPolyfill('toggle', {newState: 'open'}));
});

const hidePopoverMock = vi.fn(function (this: HTMLElement) {
  if (!this.hasAttribute('data-popover-open')) return;
  this.removeAttribute('data-popover-open');
  this.dispatchEvent(new ToggleEventPolyfill('toggle', {newState: 'closed'}));
});

function installNativePopover() {
  Object.defineProperty(HTMLElement.prototype, 'popover', {
    configurable: true,
    value: 'manual',
  });
  HTMLElement.prototype.showPopover = showPopoverMock;
  HTMLElement.prototype.hidePopover = hidePopoverMock;
}

type PopoverProtoPatch = {
  popover?: unknown;
  showPopover?: () => void;
  hidePopover?: () => void;
};

function removeNativePopover() {
  const proto = HTMLElement.prototype as PopoverProtoPatch;
  delete proto.popover;
  delete proto.showPopover;
  delete proto.hidePopover;
}


type MockRect = {
  top: number;
  left: number;
  bottom: number;
  right: number;
  width: number;
  height: number;
};

const zeroRect = () =>
  ({top: 0, left: 0, bottom: 0, right: 0, width: 0, height: 0, x: 0, y: 0, toJSON: () => ({})});

function mockRects(panelRect: MockRect | (() => MockRect), triggerRect: MockRect) {
  const panel = typeof panelRect === 'function' ? panelRect : () => panelRect;
  return vi
    .spyOn(Element.prototype, 'getBoundingClientRect')
    .mockImplementation(function (this: HTMLElement) {
      if (this.dataset.rect === 'panel' || this.hasAttribute('popover'))
        return {...zeroRect(), ...panel()};
      if (this.dataset.rect === 'trigger' || this.getAttribute('role') === 'button')
        return {...zeroRect(), ...triggerRect};
      return zeroRect();
    });
}

function mountForPlace(panelRect: MockRect, triggerRect: MockRect) {
  const panelEl = document.createElement('div');
  panelEl.dataset.rect = 'panel';
  const triggerEl = document.createElement('span');
  triggerEl.dataset.rect = 'trigger';
  document.body.append(panelEl, triggerEl);
  const spy = mockRects(panelRect, triggerRect);
  return {
    panelEl,
    triggerEl,
    restore: () => {
      spy.mockRestore();
      panelEl.remove();
      triggerEl.remove();
    },
  };
}


type HarnessProps = {
  placement?: FloatingPlacement;
  animated?: boolean;
  collision?: CollisionStrategy;
};

function FloatingHarness({
  placement = 'bottom',
  animated = true,
  collision,
}: HarnessProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLSpanElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const floating = useFloating({
    open,
    setOpen,
    triggerRef,
    panelRef,
    animated,
    collision,
  });
  return (
    <>
      <span
        ref={triggerRef}
        role="button"
        tabIndex={0}
        data-rect="trigger"
        onPointerDown={floating.onTriggerPointerDown}
        onClick={floating.onTriggerClick}
      >
        Trigger
      </span>
      <FloatingPanel
        ref={panelRef}
        behavior={floating}
        placement={placement}
        collision={collision}
        data-testid="panel"
        data-rect="panel"
      >
        Panel
      </FloatingPanel>
      <output data-testid="exited">{String(floating.exited)}</output>
    </>
  );
}


describe('placeFloatingPanel: collision strategy', () => {
  const panel = {top: 0, left: 0, bottom: 200, right: 150, width: 150, height: 200};
  const trigger = {top: 300, left: 100, bottom: 330, right: 180, width: 80, height: 30};

  it('shifts the cross axis to respect collisionPadding', () => {
    const {panelEl, triggerEl, restore} = mountForPlace(panel, {
      ...trigger,
      left: 950,
      right: 1030,
    });
    try {
      placeFloatingPanel(panelEl, triggerEl, 'bottom-span');
      expect(panelEl.style.left).toBe('874px');
      placeFloatingPanel(panelEl, triggerEl, 'bottom-span', {
        collisionPadding: 16,
      });
      expect(panelEl.style.left).toBe('858px');
    } finally {
      restore();
    }
  });

  it('flips a bottom placement earlier with bottom padding', () => {
    const {panelEl, triggerEl, restore} = mountForPlace(panel, {
      ...trigger,
      top: 530,
      bottom: 560,
    });
    try {
      placeFloatingPanel(panelEl, triggerEl, 'bottom');
      expect(panelEl.style.top).toBe('560px');
      placeFloatingPanel(panelEl, triggerEl, 'bottom', {
        collisionPadding: {bottom: 16},
      });
      expect(panelEl.style.top).toBe('330px');
      expect(panelEl.style.left).toBe('100px');
    } finally {
      restore();
    }
  });

  it('respects per-side padding objects', () => {
    const {panelEl, triggerEl, restore} = mountForPlace(panel, {
      ...trigger,
      left: 950,
      right: 1030,
    });
    try {
      placeFloatingPanel(panelEl, triggerEl, 'bottom-span', {
        collisionPadding: {right: 100},
      });
      expect(panelEl.style.left).toBe('774px');
    } finally {
      restore();
    }
  });

  it('clamps on the primary axis instead of flipping when flip is off', () => {
    const {panelEl, triggerEl, restore} = mountForPlace(panel, {
      ...trigger,
      top: 700,
      bottom: 730,
    });
    try {
      placeFloatingPanel(panelEl, triggerEl, 'bottom', {flip: false});
      expect(panelEl.style.top).toBe('568px');
      expect(panelEl.style.left).toBe('100px');
    } finally {
      restore();
    }
  });

  it('leaves the cross axis overflowing when shift is off', () => {
    const {panelEl, triggerEl, restore} = mountForPlace(panel, {
      ...trigger,
      left: 950,
      right: 1030,
    });
    try {
      placeFloatingPanel(panelEl, triggerEl, 'bottom-span', {shift: false});
      expect(panelEl.style.top).toBe('330px');
      expect(panelEl.style.left).toBe('950px');
    } finally {
      restore();
    }
  });
});


describe('useFloating animated exit (fallback path)', () => {
  it('keeps the panel un-hidden through the exit and hides it once settled', async () => {
    render(<FloatingHarness />);
    expect(screen.getByTestId('exited').textContent).toBe('true');
    fireEvent.click(screen.getByText('Trigger'));
    const panel = screen.getByTestId('panel');
    expect(panel).not.toHaveClass(floatingHidden);
    expect(screen.getByTestId('exited').textContent).toBe('false');

    fireEvent.click(screen.getByText('Trigger'));
    expect(panel).not.toHaveClass(floatingHidden);
    await waitFor(() => expect(panel).toHaveClass(floatingHidden));
    expect(screen.getByTestId('exited').textContent).toBe('true');
  });

  it('mirrors data-state through the open/close cycle', () => {
    render(<FloatingHarness />);
    const panel = screen.getByTestId('panel');
    expect(panel).toHaveAttribute('data-state', 'closed');
    fireEvent.click(screen.getByText('Trigger'));
    expect(panel).toHaveAttribute('data-state', 'open');
    fireEvent.click(screen.getByText('Trigger'));
    expect(panel).toHaveAttribute('data-state', 'closed');
  });

  it('cancels the pending hide when reopened mid-exit', async () => {
    render(<FloatingHarness />);
    const trigger = screen.getByText('Trigger');
    fireEvent.click(trigger);
    fireEvent.click(trigger);
    fireEvent.click(trigger);
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 64));
    });
    const panel = screen.getByTestId('panel');
    expect(panel).not.toHaveClass(floatingHidden);
    expect(panel).toHaveAttribute('data-state', 'open');
    expect(screen.getByTestId('exited').textContent).toBe('false');
  });

  it('hides immediately when not animated (legacy behavior)', () => {
    render(<FloatingHarness animated={false} />);
    fireEvent.click(screen.getByText('Trigger'));
    fireEvent.click(screen.getByText('Trigger'));
    expect(screen.getByTestId('panel')).toHaveClass(floatingHidden);
    expect(screen.getByTestId('panel')).not.toHaveAttribute('data-state');
  });
});


describe('useFloating animated exit (native path)', () => {
  beforeEach(() => {
    installNativePopover();
  });

  afterEach(() => {
    removeNativePopover();
    vi.restoreAllMocks();
    vi.clearAllMocks();
  });

  it('defers hidePopover until the exit settles', async () => {
    render(<FloatingHarness />);
    const trigger = screen.getByText('Trigger');
    fireEvent.click(trigger);
    expect(showPopoverMock).toHaveBeenCalledTimes(1);

    fireEvent.click(trigger);
    expect(hidePopoverMock).not.toHaveBeenCalled();
    await waitFor(() => expect(hidePopoverMock).toHaveBeenCalledTimes(1));
    expect(screen.getByTestId('exited').textContent).toBe('true');
  });

  it('cancels the pending hidePopover when reopened mid-exit', async () => {
    render(<FloatingHarness />);
    const trigger = screen.getByText('Trigger');
    fireEvent.click(trigger);
    fireEvent.click(trigger);
    fireEvent.click(trigger);
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 64));
    });
    expect(hidePopoverMock).not.toHaveBeenCalled();
    expect(screen.getByTestId('panel')).toHaveAttribute('data-state', 'open');
    expect(screen.getByTestId('exited').textContent).toBe('false');
  });

  it('marks the panel exited when the browser closes it directly', () => {
    render(<FloatingHarness />);
    fireEvent.click(screen.getByText('Trigger'));
    act(() => {
      screen
        .getByTestId('panel')
        .dispatchEvent(
          new ToggleEventPolyfill('toggle', {newState: 'closed'})
        );
    });
    expect(screen.getByTestId('exited').textContent).toBe('true');
  });

  it('does not resurrect the open state when a queued show-echo lands after a rapid close', async () => {
    HTMLElement.prototype.showPopover = function (this: HTMLElement) {
      this.setAttribute('data-popover-open', '');
      setTimeout(() => {
        this.dispatchEvent(
          new ToggleEventPolyfill('toggle', {newState: 'open'})
        );
      }, 0);
    };
    render(<FloatingHarness />);
    const trigger = screen.getByText('Trigger');
    fireEvent.click(trigger);
    fireEvent.click(trigger);
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 64));
    });
    expect(screen.getByTestId('panel')).toHaveAttribute('data-state', 'closed');
    await waitFor(() => expect(hidePopoverMock).toHaveBeenCalledTimes(1));
    expect(screen.getByTestId('exited').textContent).toBe('true');
  });

  it('does not kill a rapid reopen when the queued hide-echo lands late', async () => {
    HTMLElement.prototype.hidePopover = function (this: HTMLElement) {
      if (!this.hasAttribute('data-popover-open')) return;
      this.removeAttribute('data-popover-open');
      setTimeout(() => {
        this.dispatchEvent(
          new ToggleEventPolyfill('toggle', {newState: 'closed'})
        );
      }, 0);
    };
    render(<FloatingHarness />);
    const trigger = screen.getByText('Trigger');
    fireEvent.click(trigger);
    fireEvent.click(trigger);
    fireEvent.click(trigger);
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 64));
    });
    expect(screen.getByTestId('panel')).toHaveAttribute('data-state', 'open');
    expect(screen.getByTestId('panel')).toHaveAttribute('data-popover-open');
    expect(screen.getByTestId('exited').textContent).toBe('false');
  });
});


describe('tier-2 positioning: visibility-gated placement', () => {
  const PANEL = {top: 0, left: 0, bottom: 200, right: 150, width: 150, height: 200};
  const TRIGGER = {top: 300, left: 462, bottom: 330, right: 542, width: 80, height: 30};

  beforeEach(() => {
    installNativePopover();
    vi.spyOn(CSS, 'supports').mockReturnValue(false);
  });

  afterEach(() => {
    removeNativePopover();
    vi.restoreAllMocks();
    vi.clearAllMocks();
  });

  it('places from the measured panel rect on first open, not the open commit', () => {
    const rectSpy = mockRects(
      () =>
        document.querySelector('[popover]')?.hasAttribute('data-popover-open')
          ? PANEL
          : zeroRect(),
      TRIGGER
    );
    try {
      render(<FloatingHarness placement="top" />);
      fireEvent.click(screen.getByText('Trigger'));
      const panel = screen.getByTestId('panel');
      expect(panel.style.left).toBe('427px');
      expect(panel.style.top).toBe('100px');
    } finally {
      rectSpy.mockRestore();
    }
  });

  it('re-places on scroll while shown', () => {
    const trig = {...TRIGGER};
    const rectSpy = mockRects(PANEL, trig);
    try {
      render(<FloatingHarness placement="top" />);
      fireEvent.click(screen.getByText('Trigger'));
      const panel = screen.getByTestId('panel');
      expect(panel.style.top).toBe('100px');
      trig.top = 500;
      trig.bottom = 530;
      fireEvent.scroll(window);
      expect(panel.style.top).toBe('300px');
    } finally {
      rectSpy.mockRestore();
    }
  });

  it('places again on reopen', async () => {
    const trig = {...TRIGGER};
    const rectSpy = mockRects(PANEL, trig);
    try {
      render(<FloatingHarness placement="top" />);
      const trigger = screen.getByText('Trigger');
      fireEvent.click(trigger);
      expect(screen.getByTestId('panel').style.top).toBe('100px');

      fireEvent.click(trigger);
      await waitFor(() => expect(hidePopoverMock).toHaveBeenCalledTimes(1));
      trig.top = 500;
      trig.bottom = 530;
      fireEvent.click(trigger);
      expect(screen.getByTestId('panel').style.top).toBe('300px');
    } finally {
      rectSpy.mockRestore();
    }
  });
});


const translateOf = (el: HTMLElement): [string, string] => {
  const [x = '', y = '0px'] = el.style.translate.split(/\s+/);
  return [x, y];
};

describe('tier-1 anchored nudge', () => {
  const TRIGGER = {top: 300, left: 462, bottom: 330, right: 542, width: 80, height: 30};
  const OVERFLOW = {top: 300, left: 924, bottom: 500, right: 1074, width: 150, height: 200};
  const FITS = {top: 300, left: 100, bottom: 500, right: 250, width: 150, height: 200};

  beforeEach(() => {
    installNativePopover();
  });

  afterEach(() => {
    removeNativePopover();
    vi.restoreAllMocks();
    vi.clearAllMocks();
  });

  it('nudges the panel back inside the viewport on the cross axis', () => {
    const rectSpy = mockRects(OVERFLOW, TRIGGER);
    try {
      render(<FloatingHarness placement="bottom-span" />);
      fireEvent.click(screen.getByText('Trigger'));
      expect(translateOf(screen.getByTestId('panel'))).toEqual(['-50px', '0px']);
    } finally {
      rectSpy.mockRestore();
    }
  });

  it('honors collisionPadding in the nudge', () => {
    const rectSpy = mockRects(OVERFLOW, TRIGGER);
    try {
      render(
        <FloatingHarness placement="bottom-span" collision={{collisionPadding: 24}} />
      );
      fireEvent.click(screen.getByText('Trigger'));
      expect(translateOf(screen.getByTestId('panel'))).toEqual(['-74px', '0px']);
    } finally {
      rectSpy.mockRestore();
    }
  });

  it('clears the nudge when the panel fits', () => {
    const rectSpy = mockRects(FITS, TRIGGER);
    try {
      render(<FloatingHarness placement="bottom-span" />);
      fireEvent.click(screen.getByText('Trigger'));
      expect(screen.getByTestId('panel').style.translate).toBe('');
    } finally {
      rectSpy.mockRestore();
    }
  });

  it('leaves the panel overflowing when shift is off', () => {
    const rectSpy = mockRects(OVERFLOW, TRIGGER);
    try {
      render(
        <FloatingHarness placement="bottom-span" collision={{shift: false}} />
      );
      fireEvent.click(screen.getByText('Trigger'));
      expect(screen.getByTestId('panel').style.translate).toBe('');
    } finally {
      rectSpy.mockRestore();
    }
  });

  it('re-nudges on scroll', () => {
    const box = {...FITS};
    const rectSpy = mockRects(() => box, TRIGGER);
    try {
      render(<FloatingHarness placement="bottom-span" />);
      fireEvent.click(screen.getByText('Trigger'));
      expect(screen.getByTestId('panel').style.translate).toBe('');
      box.left = 924;
      box.right = 1074;
      fireEvent.scroll(window);
      expect(translateOf(screen.getByTestId('panel'))).toEqual(['-50px', '0px']);
    } finally {
      rectSpy.mockRestore();
    }
  });

  it('clears the nudge when the panel closes', async () => {
    const rectSpy = mockRects(OVERFLOW, TRIGGER);
    try {
      render(<FloatingHarness placement="bottom-span" />);
      fireEvent.click(screen.getByText('Trigger'));
      expect(translateOf(screen.getByTestId('panel'))).toEqual(['-50px', '0px']);
      fireEvent.click(screen.getByText('Trigger'));
      await waitFor(() => expect(hidePopoverMock).toHaveBeenCalledTimes(1));
      await waitFor(() =>
        expect(screen.getByTestId('panel').style.translate).toBe('')
      );
    } finally {
      rectSpy.mockRestore();
    }
  });
});

describe('FloatingHarness accessibility', () => {
  it('has no axe violations while open', async () => {
    const {axe} = await import('jest-axe');
    render(<FloatingHarness />);
    fireEvent.click(screen.getByText('Trigger'));
    const results = await axe(document.body, {
      rules: {region: {enabled: false}},
    });
    expect(results.violations).toEqual([]);
  });
});
