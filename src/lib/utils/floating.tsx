/* eslint-disable react-refresh/only-export-components --
   internal primitives module (hooks + classes + panel component), not a
   fast-refresh boundary; consumers re-render through their own files. */
import type {
  ComponentProps,
  CSSProperties,
  Dispatch,
  KeyboardEvent as ReactKeyboardEvent,
  ReactNode,
  Ref,
  RefObject,
  SetStateAction,
} from 'react';

import type { CollisionStrategy } from './collision';

import { css } from '@linaria/core';
import {
  useCallback,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';

import { computeFloatingPosition, mirrorPlacement, resolvePadding } from './collision';
import { getDirection } from './direction';
import { whenExitSettles } from './presence';
import { addViewportPlacementListener } from './viewport-placement';


const CLICK_WINDOW = 500;

export function supportsNativePopover(): boolean {
  return (
    typeof HTMLElement !== 'undefined' && 'popover' in HTMLElement.prototype
  );
}

export function supportsAnchorPositioning(): boolean {
  return (
    supportsNativePopover() &&
    typeof CSS !== 'undefined' &&
    typeof CSS.supports === 'function' &&
    CSS.supports('anchor-name: --haze-floating-probe')
  );
}


const floatingNative = css`
  inset: auto;
  margin: 0;
`;

const floatingAnchored = css`
  position-anchor: var(--haze-floating-anchor);
`;

const floatingFixed = css`
  position: fixed;
`;

export const floatingHidden = css`
  display: none;
`;

const floatingAnimated = css`
  opacity: 1;
  transition:
    opacity var(--haze-duration-fast) var(--haze-ease),
    display var(--haze-duration-fast) var(--haze-ease) allow-discrete,
    overlay var(--haze-duration-fast) var(--haze-ease) allow-discrete;

  &[data-state='open'] {
    animation: haze-floating-in var(--haze-duration-fast) var(--haze-ease);
  }

  &[data-state='closed'] {
    opacity: 0;
    animation: haze-floating-out var(--haze-duration-fast) var(--haze-ease)
      forwards;
  }

  @starting-style {
    &[data-state='open'] {
      opacity: 0;
    }
  }

  @keyframes haze-floating-in {
    from {
      opacity: 0;
    }
  }

  @keyframes haze-floating-out {
    to {
      opacity: 0;
    }
  }
`;

const anchoredBottom = css`
  position-area: bottom span-right;
  margin-top: var(--haze-space-1);
  position-try-fallbacks: flip-block;
`;

const anchoredBottomCenter = css`
  position-area: bottom center;
  margin-top: var(--haze-space-1);
  position-try-fallbacks: flip-block;
`;

const anchoredBottomEnd = css`
  position-area: bottom span-left;
  margin-top: var(--haze-space-1);
  position-try-fallbacks: flip-block;
`;

const anchoredTop = css`
  position-area: top center;
  margin-bottom: var(--haze-space-1);
  position-try-fallbacks: flip-block;
`;

const anchoredLeft = css`
  position-area: left center;
  margin-right: var(--haze-space-1);
  position-try-fallbacks: flip-inline;
`;

const anchoredRight = css`
  position-area: right center;
  margin-left: var(--haze-space-1);
  position-try-fallbacks: flip-inline;
`;

const anchoredLogicalBottom = css`
  position-area: span-inline-end block-end;
  margin-block-start: var(--haze-space-1);
  position-try-fallbacks: flip-block;
`;

const anchoredLogicalBottomCenter = css`
  position-area: block-end center;
  margin-block-start: var(--haze-space-1);
  position-try-fallbacks: flip-block;
`;

const anchoredLogicalBottomEnd = css`
  position-area: span-inline-start block-end;
  margin-block-start: var(--haze-space-1);
  position-try-fallbacks: flip-block;
`;

const anchoredLogicalTop = css`
  position-area: block-start center;
  margin-block-end: var(--haze-space-1);
  position-try-fallbacks: flip-block;
`;

const anchoredLogicalLeft = css`
  position-area: inline-start center;
  margin-inline-end: var(--haze-space-1);
  position-try-fallbacks: flip-inline;
`;

const anchoredLogicalRight = css`
  position-area: inline-end center;
  margin-inline-start: var(--haze-space-1);
  position-try-fallbacks: flip-inline;
`;

let logicalPositionArea: boolean | undefined;

function supportsLogicalPositionArea(): boolean {
  if (logicalPositionArea === undefined) {
    logicalPositionArea =
      supportsAnchorPositioning() &&
      typeof CSS !== 'undefined' &&
      typeof CSS.supports === 'function' &&
      CSS.supports('position-area: span-inline-end block-end') &&
      CSS.supports('position-area: inline-start center');
  }
  return logicalPositionArea;
}

const fallbackBottom = css`
  position: absolute;
  top: 100%;
  left: 0;
  z-index: var(--haze-z-overlay-fallback);
  margin-top: var(--haze-space-1);
`;

const fallbackBottomSpan = fallbackBottom;

const fallbackBottomCenter = css`
  position: absolute;
  top: 100%;
  left: 50%;
  transform: translateX(-50%);
  z-index: var(--haze-z-overlay-fallback);
  margin-top: var(--haze-space-1);
`;

const fallbackBottomEnd = css`
  position: absolute;
  top: 100%;
  right: 0;
  z-index: var(--haze-z-overlay-fallback);
  margin-top: var(--haze-space-1);
`;

const fallbackTop = css`
  position: absolute;
  bottom: 100%;
  left: 50%;
  transform: translateX(-50%);
  z-index: var(--haze-z-overlay-fallback);
  margin-bottom: var(--haze-space-1);
`;

const fallbackLeft = css`
  position: absolute;
  right: 100%;
  top: 50%;
  transform: translateY(-50%);
  z-index: var(--haze-z-overlay-fallback);
  margin-right: var(--haze-space-1);
`;

const fallbackRight = css`
  position: absolute;
  left: 100%;
  top: 50%;
  transform: translateY(-50%);
  z-index: var(--haze-z-overlay-fallback);
  margin-left: var(--haze-space-1);
`;

const gapBelow = css`
  margin-top: var(--haze-space-1);
`;

const gapAbove = css`
  margin-bottom: var(--haze-space-1);
`;

const gapBefore = css`
  margin-right: var(--haze-space-1);
`;

const gapAfter = css`
  margin-left: var(--haze-space-1);
`;

const anchoredPlacements = {
  bottom: anchoredBottom,
  'bottom-span': anchoredBottom,
  'bottom-center': anchoredBottomCenter,
  'bottom-end': anchoredBottomEnd,
  top: anchoredTop,
  left: anchoredLeft,
  right: anchoredRight,
} as const;

const anchoredLogicalPlacements = {
  bottom: anchoredLogicalBottom,
  'bottom-span': anchoredLogicalBottom,
  'bottom-center': anchoredLogicalBottomCenter,
  'bottom-end': anchoredLogicalBottomEnd,
  top: anchoredLogicalTop,
  left: anchoredLogicalLeft,
  right: anchoredLogicalRight,
} as const;

/**
 * Legacy tier-2 placement: only reached when the engine lacks native
 * popover/anchor positioning (including jsdom). Future-facing builds whose
 * browser floor includes anchor positioning can delete this map,
 * `placeFloatingPanel` and the `fallback*` classes without touching tier 1;
 * the tier-1 path never reads them.
 */
const fallbackPlacements = {
  bottom: fallbackBottom,
  'bottom-span': fallbackBottomSpan,
  'bottom-center': fallbackBottomCenter,
  'bottom-end': fallbackBottomEnd,
  top: fallbackTop,
  left: fallbackLeft,
  right: fallbackRight,
} as const;

const gapPlacements = {
  bottom: gapBelow,
  'bottom-span': gapBelow,
  'bottom-center': gapBelow,
  'bottom-end': gapBelow,
  top: gapAbove,
  left: gapBefore,
  right: gapAfter,
} as const;

type AnchorablePlacement = keyof typeof anchoredPlacements;

export type FloatingPlacement = AnchorablePlacement | 'point';


const subscribeNever = () => (): void => undefined;
const snapshotMounted = () => true;
const snapshotUnmounted = () => false;

type UseFloatingOptions = {
  open: boolean;
  setOpen: Dispatch<SetStateAction<boolean>>;
  triggerRef: RefObject<HTMLElement | null>;
  panelRef: RefObject<HTMLElement | null>;
  animated?: boolean;
  collision?: CollisionStrategy;
};

export type FloatingBehavior = {
  open: boolean;
  native: boolean;
  anchored: boolean;
  shown: boolean;
  dataState: 'open' | 'closed' | undefined;
  exited: boolean;
  collision: CollisionStrategy | undefined;
  direction: 'ltr' | 'rtl';
  anchorName: string;
  triggerStyle: CSSProperties | undefined;
  onTriggerPointerDown: () => void;
  onTriggerClick: () => void;
  panelAttrs: { popover: 'auto' | undefined; style: CSSProperties | undefined };
  panelClasses: (string | false)[];
  triggerRef: RefObject<HTMLElement | null>;
  panelRef: RefObject<HTMLElement | null>;
};

export function useOpenAdaptor(
  open: boolean,
  onOpenChange: (open: boolean) => void
): Dispatch<SetStateAction<boolean>> {
  return useCallback(
    (next) => onOpenChange(typeof next === 'function' ? next(open) : next),
    [onOpenChange, open]
  );
}

export function useOpenWithChange<T>(
  open: T,
  setOpen: Dispatch<SetStateAction<T>>,
  onOpenChange?: (open: T) => void
): Dispatch<SetStateAction<T>> {
  return useCallback(
    (next) => {
      const value =
        typeof next === 'function' ? (next as (prev: T) => T)(open) : next;
      setOpen(value);
      onOpenChange?.(value);
    },
    [open, setOpen, onOpenChange]
  );
}

type FloatingHandle = {
  open: () => void;
  close: () => void;
  focusTrigger: () => void;
};

export function useFloatingHandle({
  ref,
  setOpen,
  triggerRef,
  disabled = false,
}: {
  ref?: Ref<FloatingHandle>;
  setOpen: Dispatch<SetStateAction<boolean>>;
  triggerRef: RefObject<HTMLElement | null>;
  disabled?: boolean;
}): void {
  useImperativeHandle(
    ref,
    () => ({
      open: () => {
        if (!disabled) setOpen(true);
      },
      close: () => {
        setOpen(false);
      },
      focusTrigger: () => {
        triggerRef.current?.focus();
      },
    }),
    [setOpen, disabled, triggerRef]
  );
}

export function useFloating({
  open,
  setOpen,
  triggerRef,
  panelRef,
  animated,
  collision,
}: UseFloatingOptions): FloatingBehavior {
  const id = useId();
  const anchorName = `--haze-floating-${id.replace(/[^a-zA-Z0-9]/g, '')}`;

  const engineKnown = useSyncExternalStore(
    subscribeNever,
    snapshotMounted,
    snapshotUnmounted
  );

  const native = engineKnown && supportsNativePopover();
  const anchored = engineKnown && supportsAnchorPositioning();

  const [exited, setExited] = useState(!open);
  const [prevOpen, setPrevOpen] = useState(open);
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) setExited(false);
  }

  const shownRef = useRef(false);
  const [shown, setShown] = useState(false);
  const panelElRef = useRef<HTMLElement | null>(null);
  const pointerDismissAt = useRef(-Infinity);
  const suppressClickAt = useRef(-Infinity);
  const hideRequestedRef = useRef<{el: HTMLElement} | null>(null);

  useEffect(() => {
    const el = panelRef.current;
    if (!el || !native) return;
    if (el !== panelElRef.current) {
      panelElRef.current = el;
      shownRef.current = false;
      setShown(false);
    }
    let exitActive = true;

    const hideNow = () => {
      hideRequestedRef.current = {el};
      el.hidePopover();
    };
    const beginExit = () => {
      if (!shownRef.current || el !== panelRef.current) return;
      if (animated) {
        const hideWhenSettled = () => {
          if (!exitActive || !shownRef.current || el !== panelRef.current) {
            return;
          }
          hideNow();
        };
        const settle = whenExitSettles(el);
        if (settle) void settle.then(hideWhenSettled);
        else hideWhenSettled();
      } else {
        hideNow();
      }
    };

    const handleToggle = (event: Event) => {
      const newState = (event as ToggleEvent).newState;
      shownRef.current = newState === 'open';
      setShown(shownRef.current);
      if (newState === 'closed') {
        if (animated) setExited(true);
        const echo = hideRequestedRef.current?.el === el;
        hideRequestedRef.current = null;
        if (echo) {
          if (open) el.showPopover();
          return;
        }
        if (open) {
          if (performance.now() - pointerDismissAt.current < CLICK_WINDOW) {
            suppressClickAt.current = performance.now();
          }
          pointerDismissAt.current = -Infinity;
          setOpen(false);
        }
      } else if (!open) {
        beginExit();
      }
    };
    el.addEventListener('toggle', handleToggle);
    if (open) {
      if (!shownRef.current) el.showPopover();
    } else {
      beginExit();
    }
    return () => {
      exitActive = false;
      el.removeEventListener('toggle', handleToggle);
    };
  }, [native, open, setOpen, panelRef, animated]);

  useEffect(() => {
    if (native || !open) return;
    const isInside = (target: EventTarget | null) => {
      if (!(target instanceof Node)) return false;
      return Boolean(
        triggerRef.current?.contains(target) || panelRef.current?.contains(target)
      );
    };
    const handlePointerDown = (event: PointerEvent) => {
      if (!isInside(event.target)) setOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [native, open, setOpen, triggerRef, panelRef]);

  useEffect(() => {
    if (native || !animated || open || exited) return;
    let active = true;
    const el = panelRef.current;
    const settle = el ? whenExitSettles(el) : null;
    const finish = () => {
      if (active) setExited(true);
    };
    if (settle) void settle.then(finish);
    else finish();
    return () => {
      active = false;
    };
  }, [native, animated, open, exited, panelRef]);

  const onTriggerPointerDown = useCallback(() => {
    if (open) pointerDismissAt.current = performance.now();
  }, [open]);

  const onTriggerClick = useCallback(() => {
    if (performance.now() - suppressClickAt.current < CLICK_WINDOW) {
      suppressClickAt.current = -Infinity;
      return;
    }
    setOpen((prev) => !prev);
  }, [setOpen]);

  const [direction, setDirection] = useState<'ltr' | 'rtl'>('ltr');
  useEffect(() => {
    const next = getDirection(triggerRef.current);
    setDirection((prev) => (prev === next ? prev : next));
  }, [triggerRef, open]);

  return {
    open,
    native,
    anchored,
    shown: native ? shown : open,
    dataState: animated ? (open ? 'open' : 'closed') : undefined,
    exited: animated ? exited : !open,
    collision,
    direction,
    anchorName,
    triggerStyle: anchored ? { anchorName } : undefined,
    onTriggerPointerDown,
    onTriggerClick,
    panelAttrs: {
      popover: native || !engineKnown ? 'auto' : undefined,
      style: anchored
        ? ({ '--haze-floating-anchor': anchorName } as CSSProperties)
        : undefined,
    },
    panelClasses: [
      native && floatingNative,
      native && anchored && floatingAnchored,
      native && !anchored && floatingFixed,
      !native && !open && (!animated || exited) && floatingHidden,
      !!animated && floatingAnimated,
    ],
    triggerRef,
    panelRef,
  };
}


export function floatingPlacementClasses(
  behavior: Pick<FloatingBehavior, 'native' | 'anchored'>,
  placement: FloatingPlacement,
  dir: 'ltr' | 'rtl' = 'ltr'
): (string | false)[] {
  if (placement === 'point') return [];
  const physical = mirrorPlacement(placement, dir);
  return [
    behavior.native &&
      behavior.anchored &&
      (supportsLogicalPositionArea()
        ? anchoredLogicalPlacements[placement]
        : anchoredPlacements[physical]),
    behavior.native && !behavior.anchored && gapPlacements[physical],
    !behavior.native && fallbackPlacements[physical],
  ];
}

function readGap(
  panel: HTMLElement,
  margin: 'marginTop' | 'marginBottom' | 'marginLeft' | 'marginRight'
): number {
  return parseFloat(getComputedStyle(panel)[margin]) || 0;
}

function shiftInto(
  start: number,
  size: number,
  extent: number,
  padStart: number,
  padEnd: number
): number {
  const min = padStart;
  const max = Math.max(min, extent - padEnd - size);
  return Math.min(Math.max(start, min), max) - start;
}

/** Legacy JS placement for engines without CSS anchor positioning. */
export function placeFloatingPanel(
  panel: HTMLElement,
  trigger: HTMLElement,
  placement: FloatingPlacement,
  collision?: CollisionStrategy
): void {
  if (placement === 'point') return;
  const rect = trigger.getBoundingClientRect();
  const box = panel.getBoundingClientRect();
  const viewport = {width: window.innerWidth, height: window.innerHeight};
  const gap = {
    below: readGap(panel, 'marginTop'),
    above: readGap(panel, 'marginBottom'),
    before: readGap(panel, 'marginRight'),
    after: readGap(panel, 'marginLeft'),
  };
  const {top, left} = computeFloatingPosition({
    trigger: rect,
    panel: box,
    viewport,
    placement,
    gap,
    dir: getDirection(trigger),
    strategy: {
      flip: collision?.flip ?? true,
      shift: collision?.shift ?? true,
      padding: resolvePadding(collision?.collisionPadding),
    },
  });
  panel.style.top = `${top}px`;
  panel.style.left = `${left}px`;
}

export function useFloatingPosition({
  behavior,
  placement,
  collision,
}: {
  behavior: FloatingBehavior;
  placement: FloatingPlacement;
  collision?: CollisionStrategy;
}): void {
  const { native, anchored, shown, triggerRef, panelRef } = behavior;
  useEffect(() => {
    if (!native || placement === 'point' || !shown) return;
    const panel = panelRef.current;
    if (!panel) return;

    if (anchored) {
      const shift = collision?.shift !== false;
      const pad = resolvePadding(collision?.collisionPadding);
      const horizontal = placement === 'left' || placement === 'right';
      const nudge = () => {
        if (!shift) {
          panel.style.translate = '';
          return;
        }
        const box = panel.getBoundingClientRect();
        const dx = horizontal
          ? 0
          : shiftInto(
              box.left,
              box.width,
              window.innerWidth,
              pad.left,
              pad.right
            );
        const dy = horizontal
          ? shiftInto(
              box.top,
              box.height,
              window.innerHeight,
              pad.top,
              pad.bottom
            )
          : 0;
        panel.style.translate =
          dx === 0 && dy === 0 ? '' : `${dx}px ${dy}px`;
      };
      nudge();
      const teardown = addViewportPlacementListener(nudge);
      return () => {
        teardown();
        panel.style.translate = '';
      };
    }

    const trigger = triggerRef.current;
    if (!trigger) return;
    const place = () => placeFloatingPanel(panel, trigger, placement, collision);
    place();
    return addViewportPlacementListener(place);
  }, [native, anchored, shown, placement, collision, triggerRef, panelRef]);
}


type FloatingPanelProps = {
  behavior: FloatingBehavior;
  placement?: FloatingPlacement;
  collision?: CollisionStrategy;
  visualClass?: string;
  className?: string;
  children?: ReactNode;
  style?: CSSProperties;
} & Omit<ComponentProps<'div'>, 'className' | 'children' | 'style'>;

export function FloatingPanel({
  behavior,
  placement,
  collision,
  visualClass,
  className,
  style,
  children,
  ...rest
}: FloatingPanelProps) {
  useFloatingPosition({
    behavior,
    placement: placement ?? 'point',
    collision: collision ?? behavior.collision,
  });

  const mergedStyle =
    behavior.panelAttrs.style || style
      ? { ...behavior.panelAttrs.style, ...style }
      : undefined;

  return (
    <div
      data-slot='content'
      {...(behavior.dataState !== undefined && {
        'data-state': behavior.dataState,
      })}
      {...rest}
      {...behavior.panelAttrs}
      style={mergedStyle}
      x-class={[
        visualClass,
        ...behavior.panelClasses,
        ...(placement
          ? floatingPlacementClasses(behavior, placement, behavior.direction)
          : []),
        className,
      ]}
    >
      {children}
    </div>
  );
}


type FloatingTriggerSpanProps = {
  behavior: Pick<
    FloatingBehavior,
    'triggerStyle' | 'onTriggerPointerDown' | 'onTriggerClick'
  >;
  open: boolean;
  controlsId: string;
  haspopup?: 'true' | 'menu' | 'listbox' | 'tree' | 'grid' | 'dialog';
  disabled?: boolean;
  className?: string;
  onEscape?: () => void;
  children: ReactNode;
  ref?: Ref<HTMLSpanElement>;
};

export function FloatingTriggerSpan({
  behavior,
  open,
  controlsId,
  haspopup = 'true',
  disabled = false,
  className,
  onEscape,
  children,
  ref,
}: FloatingTriggerSpanProps) {
  const handleKeyDown = (event: ReactKeyboardEvent<HTMLSpanElement>) => {
    if (disabled) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      behavior.onTriggerClick();
      return;
    }
    if (event.key === 'Escape' && open && onEscape !== undefined) {
      event.preventDefault();
      event.stopPropagation();
      onEscape();
    }
  };

  return (
    <span
      ref={ref}
      data-slot='trigger'
      className={className}
      role='button'
      tabIndex={disabled ? -1 : 0}
      aria-disabled={disabled || undefined}
      aria-haspopup={haspopup}
      aria-expanded={open}
      aria-controls={controlsId}
      style={behavior.triggerStyle}
      onPointerDown={disabled ? undefined : behavior.onTriggerPointerDown}
      onClick={disabled ? undefined : behavior.onTriggerClick}
      onKeyDown={handleKeyDown}
    >
      {children}
    </span>
  );
}
