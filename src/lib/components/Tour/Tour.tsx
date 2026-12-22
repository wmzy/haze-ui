import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import type { ControlOrValue } from 'react-use-control';
import type { FloatingPlacement } from '../../utils/floating';

import { css } from '@linaria/core';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useControl } from 'react-use-control';

import { computeFloatingPosition, resolvePadding } from '../../utils/collision';
import { presenceOverlayFade } from '../../utils/dialog-skin';
import { getDirection } from '../../utils/direction';
import { focusRingForcedColors } from '../../utils/focus-ring-delta';
import { Presence } from '../../utils/presence';
import { addViewportPlacementListener } from '../../utils/viewport-placement';
import Button from '../Button/Button';
import { useStrings } from '../LocaleProvider';
import { formatString } from '../LocaleProvider/locale';

type TourCloseReason = 'done' | 'skip';

type TourPlacement = Exclude<FloatingPlacement, 'point'>;

type TourStep = {
  target: string | (() => HTMLElement | null);
  title?: ReactNode;
  content: ReactNode;
  placement?: TourPlacement;
};

type TourProps = {
  steps: TourStep[];
  open?: ControlOrValue<boolean>;
  current?: ControlOrValue<number>;
  onClose?: (reason: TourCloseReason) => void;
  onStepChange?: (index: number) => void;
  maskClosable?: boolean;
  className?: string;
} & Omit<ComponentPropsWithoutRef<'div'>, 'className' | 'title' | 'children'>;

const SPOTLIGHT_PAD = 8;
const CARD_GAP = 16;

type SpotlightRect = {
  top: number;
  left: number;
  width: number;
  height: number;
};

function resolveTarget(step: TourStep): HTMLElement | null {
  const { target } = step;
  if (typeof target === 'function') return target();
  try {
    return document.querySelector<HTMLElement>(target);
  } catch {
    return null;
  }
}


const overlay = css`
  position: fixed;
  inset: 0;
  z-index: var(--haze-z-overlay);
  font-family: var(--haze-font-sans);
  color: var(--haze-color-text);
`;

const spotlight = css`
  position: absolute;
  border-radius: var(--haze-radius-md);
  pointer-events: none;
  box-shadow:
    0 0 0 3px var(--haze-color-focus-ring),
    0 0 0 9999px var(--haze-color-scrim);

  transition:
    top var(--haze-duration-normal) var(--haze-ease),
    left var(--haze-duration-normal) var(--haze-ease),
    width var(--haze-duration-normal) var(--haze-ease),
    height var(--haze-duration-normal) var(--haze-ease);
`;

const mask = css`
  position: absolute;
  inset: 0;
  background: var(--haze-color-scrim);
  pointer-events: none;
`;

const card = css`
  position: fixed;
  top: 0;
  left: 0;
  z-index: var(--haze-z-local-1);
  max-width: 360px;
  padding: var(--haze-space-4);
  background: var(--haze-color-bg);
  border: 1px solid var(--haze-color-border);
  border-radius: var(--haze-radius-lg);
  box-shadow: var(--haze-shadow-xl);

  [data-state='open'] & {
    animation: haze-tour-card-in var(--haze-duration-normal) var(--haze-ease);
  }

  [data-state='closed'] & {
    animation: haze-tour-card-out var(--haze-duration-fast) var(--haze-ease);
  }

  @keyframes haze-tour-card-in {
    from {
      opacity: 0;
    }
  }

  @keyframes haze-tour-card-out {
    to {
      opacity: 0;
    }
  }

  &:focus-visible {
    outline: none;
    box-shadow:
      var(--haze-shadow-xl),
      0 0 0 3px var(--haze-color-focus-ring);

${focusRingForcedColors}
  }
`;

const centeredCard = css`
  top: 50%;
  left: 50%;
  translate: -50% -50%;
`;

const titleStyle = css`
  margin: 0 0 var(--haze-space-2);
  font-size: var(--haze-text-base);
  font-weight: var(--haze-weight-semibold);
`;

const bodyStyle = css`
  margin-block-end: var(--haze-space-4);
  font-size: var(--haze-text-sm);
  color: var(--haze-color-text-secondary);
  line-height: var(--haze-leading-relaxed);
`;

const footerStyle = css`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: var(--haze-space-2);
`;

const counterStyle = css`
  margin-inline-end: auto;
  font-size: var(--haze-text-xs);
  color: var(--haze-color-text-muted);
`;


export default function Tour({
  steps,
  open: openControl,
  current: currentControl,
  onClose,
  onStepChange,
  maskClosable = false,
  className,
  ...rest
}: TourProps) {
  const [open, setOpen] = useControl(openControl, false);
  const [current, setCurrent] = useControl(currentControl, 0);
  const strings = useStrings('tour');
  const titleId = `haze-tour-title-${useId()}`;
  const counterId = `haze-tour-step-${useId()}`;

  const total = steps.length;
  const index = Math.min(Math.max(current, 0), Math.max(total - 1, 0));
  const step = total > 0 ? steps[index] : undefined;
  const last = index >= total - 1;
  const placement = step?.placement ?? 'bottom';
  const stepOf = formatString(strings.stepOf, { current: index + 1, total });

  const [prevOpen, setPrevOpen] = useState(open);
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open && currentControl === undefined) setCurrent(0);
  }

  const cardRef = useRef<HTMLDivElement | null>(null);
  const focusedStepRef = useRef(-1);
  const [spot, setSpot] = useState<SpotlightRect | null>(null);
  const spotRef = useRef<SpotlightRect | null>(null);

  const close = useCallback(
    (reason: TourCloseReason) => {
      setOpen(false);
      onClose?.(reason);
    },
    [onClose, setOpen]
  );

  const goTo = useCallback(
    (next: number) => {
      setCurrent(next);
      onStepChange?.(next);
    },
    [onStepChange, setCurrent]
  );

  useEffect(() => {
    if (!open) return;
    const active = total > 0 ? steps[index] : undefined;
    const card = cardRef.current;
    if (!active || !card) return;

    const el = resolveTarget(active);
    el?.scrollIntoView({ block: 'nearest' });

    const applySpot = (next: SpotlightRect | null) => {
      const prev = spotRef.current;
      const changed =
        (prev === null) !== (next === null) ||
        (prev !== null &&
          next !== null &&
          (prev.top !== next.top ||
            prev.left !== next.left ||
            prev.width !== next.width ||
            prev.height !== next.height));
      if (changed) {
        spotRef.current = next;
        setSpot(next);
      }
    };

    const place = () => {
      const rect = el?.getBoundingClientRect();
      if (!el || !rect || (rect.width === 0 && rect.height === 0)) {
        card.style.top = '';
        card.style.left = '';
        applySpot(null);
        return;
      }
      const box = card.getBoundingClientRect();
      const { top, left } = computeFloatingPosition({
        trigger: rect,
        panel: { width: box.width, height: box.height },
        viewport: { width: window.innerWidth, height: window.innerHeight },
        placement,
        gap: {
          below: CARD_GAP,
          above: CARD_GAP,
          before: CARD_GAP,
          after: CARD_GAP,
        },
        dir: getDirection(card),
        strategy: { flip: true, shift: true, padding: resolvePadding() },
      });
      card.style.top = `${top}px`;
      card.style.left = `${left}px`;
      applySpot({
        top: rect.top - SPOTLIGHT_PAD,
        left: rect.left - SPOTLIGHT_PAD,
        width: rect.width + SPOTLIGHT_PAD * 2,
        height: rect.height + SPOTLIGHT_PAD * 2,
      });
    };

    place();

    return addViewportPlacementListener(place, { throttle: true });
  }, [open, steps, index, total, placement]);

  useEffect(() => {
    if (!open) {
      focusedStepRef.current = -1;
      return;
    }
    if (focusedStepRef.current === index) return;
    focusedStepRef.current = index;
    cardRef.current?.focus();
  }, [open, index]);

  useEffect(() => {
    if (!open || total === 0) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return;
      if (event.key === 'Escape') {
        close('skip');
        return;
      }
      const node = event.target;
      if (
        node instanceof HTMLElement &&
        (node.isContentEditable ||
          node.tagName === 'INPUT' ||
          node.tagName === 'TEXTAREA' ||
          node.tagName === 'SELECT')
      ) {
        return;
      }
      const next =
        getDirection(
          node instanceof Element ? node : cardRef.current
        ) === 'rtl'
          ? 'ArrowLeft'
          : 'ArrowRight';
      const prev = next === 'ArrowLeft' ? 'ArrowRight' : 'ArrowLeft';
      if (event.key === next && !last) {
        event.preventDefault();
        goTo(index + 1);
      } else if (event.key === prev && index > 0) {
        event.preventDefault();
        goTo(index - 1);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, total, index, last, close, goTo]);

  if (!step || typeof document === 'undefined') return null;

  return createPortal(
    <Presence present={open}>
      <div
        data-slot='tour'
        x-class={[overlay, presenceOverlayFade]}
        onClick={
          maskClosable
            ? (event) => {
                if (open && event.target === event.currentTarget) {
                  close('skip');
                }
              }
            : undefined
        }
      >
        {spot !== null ? (
          <div
            data-slot='spotlight'
            data-haze-tour-spotlight=''
            aria-hidden='true'
            x-class={[spotlight]}
            style={{
              top: spot.top,
              left: spot.left,
              width: spot.width,
              height: spot.height,
            }}
          />
        ) : (
          <div data-slot='mask' aria-hidden='true' x-class={[mask]} />
        )}
        <div
          ref={cardRef}
          data-slot='content'
          role='dialog'
          aria-modal='false'
          aria-labelledby={step.title !== undefined ? titleId : counterId}
          tabIndex={-1}
          x-class={[card, spot === null && centeredCard, className]}
          {...rest}
        >
          {step.title !== undefined && (
            <h2 id={titleId} data-slot='title' x-class={[titleStyle]}>
              {step.title}
            </h2>
          )}
          <div data-slot='body' x-class={[bodyStyle]}>{step.content}</div>
          <div data-slot='footer' x-class={[footerStyle]}>
            <span id={counterId} data-slot='counter' x-class={[counterStyle]}>
              {stepOf}
            </span>
            <Button
              data-slot='skip-button'
              variant='outline'
              size='md'
              onClick={() => close('skip')}
            >
              {strings.skip}
            </Button>
            <Button
              data-slot='prev'
              variant='outline'
              size='md'
              disabled={index === 0}
              onClick={() => goTo(index - 1)}
            >
              {strings.back}
            </Button>
            <Button
              data-slot='next'
              variant='solid'
              size='md'
              onClick={() => (last ? close('done') : goTo(index + 1))}
            >
              {last ? strings.done : strings.next}
            </Button>
          </div>
        </div>
      </div>
    </Presence>,
    document.body
  );
}

export type { TourCloseReason, TourPlacement, TourProps, TourStep };
