import type {
  ComponentPropsWithoutRef,
  FocusEvent as ReactFocusEvent,
  KeyboardEvent as ReactKeyboardEvent,
  PointerEvent as ReactPointerEvent,
  ReactNode,
  Ref,
} from 'react';

import { css } from '@linaria/core';
import { useEffect } from 'react';
import { useControl } from 'react-use-control';

import { getDirection } from '../../utils/direction';
import { quantize } from '../../utils/math';
import {
  tooltipBubbleDeclarations,
  tooltipBubbleForcedColors,
} from '../../utils/tooltip-bubble-skin';

type SliderCoreProps = {
  value: number | [number, number];
  onChange: (value: number | [number, number]) => void;
  onNativeChange?: ComponentPropsWithoutRef<'input'>['onChange'];
  range?: boolean;
  tooltip?: boolean;
  tooltipFormatter?: (value: number) => ReactNode;
  marks?: Record<number, ReactNode>;
  vertical?: boolean;
  step?: number | null;
  className?: string;
  'aria-label'?: string | [string, string];
  ref?: Ref<HTMLInputElement>;
} & Omit<
  ComponentPropsWithoutRef<'input'>,
  'type' | 'value' | 'onChange' | 'aria-label' | 'step'
>;

const base = css`
  appearance: none;
  width: 100%;
  height: var(--haze-space-6);
  background: var(--haze-color-bg-muted) center / 100% 6px no-repeat;
  outline: none;
  cursor: pointer;
  transition: background var(--haze-duration-fast);

  &::-webkit-slider-thumb {
    appearance: none;
    width: 1.25rem;
    height: 1.25rem;
    border-radius: var(--haze-radius-full);
    background: var(--haze-color-primary);
    border: 2px solid var(--haze-color-bg);
    box-shadow: var(--haze-shadow-sm);
    cursor: pointer;
    transition:
      background var(--haze-duration-fast),
      box-shadow var(--haze-duration-fast);
  }

  &::-moz-range-thumb {
    width: 1.25rem;
    height: 1.25rem;
    border-radius: var(--haze-radius-full);
    background: var(--haze-color-primary);
    border: 2px solid var(--haze-color-bg);
    box-shadow: var(--haze-shadow-sm);
    cursor: pointer;
  }

  &:focus-visible {
    &::-webkit-slider-thumb {
      box-shadow: 0 0 0 3px var(--haze-color-focus-ring);
    }
    &::-moz-range-thumb {
      box-shadow: 0 0 0 3px var(--haze-color-focus-ring);
    }
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  @media (forced-colors: active) {
    background: CanvasText center / 100% 6px no-repeat;

    &::-webkit-slider-thumb {
      background: Highlight;
      border-color: HighlightText;
    }

    &::-moz-range-thumb {
      background: Highlight;
      border-color: HighlightText;
    }

    &:focus-visible {
      outline: 2px solid Highlight;
      outline-offset: 2px;
    }
  }
`;

const rangeWrapper = css`
  position: relative;
  display: block;
  width: 100%;

  &:has(input:disabled) {
    cursor: not-allowed;
    opacity: 0.5;
  }
`;

const singleWrapper = css`
  position: relative;
  display: flex;
  width: 100%;
`;

const rangeRail = css`
  display: block;
  height: var(--haze-space-6);
  background: var(--haze-color-bg-muted) center / 100% 6px no-repeat;

  @media (forced-colors: active) {
    background: CanvasText center / 100% 6px no-repeat;
  }
`;

const rangeFill = css`
  position: absolute;
  inset-block-start: 0;
  height: var(--haze-space-6);
  background: var(--haze-color-primary) center / 100% 6px no-repeat;

  @media (forced-colors: active) {
    background: Highlight center / 100% 6px no-repeat;
  }
`;

const rangeInput = css`
  position: absolute;
  inset-block-start: 0;
  inset-inline-start: 0;
  margin: 0;
  background: transparent;
  pointer-events: none;

  &::-webkit-slider-thumb {
    pointer-events: auto;
  }

  &::-moz-range-thumb {
    pointer-events: auto;
  }

  &:disabled {
    opacity: 1;
  }
`;

const verticalWrapper = css`
  --haze-slider-track: calc(var(--haze-space-16) * 2);
  position: relative;
  display: inline-flex;
  inline-size: max-content;
`;

const verticalInput = css`
  writing-mode: vertical-lr;
  direction: rtl;
  width: var(--haze-space-6);
  height: var(--haze-slider-track);
  background-size: 6px 100%;

  @media (forced-colors: active) {
    background: CanvasText center / 6px 100% no-repeat;
  }
`;

const verticalRail = css`
  width: var(--haze-space-6);
  height: var(--haze-slider-track);
  background: var(--haze-color-bg-muted) center / 6px 100% no-repeat;

  @media (forced-colors: active) {
    background: CanvasText center / 6px 100% no-repeat;
  }
`;

const verticalFill = css`
  width: var(--haze-space-6);
  background: var(--haze-color-primary) center / 6px 100% no-repeat;

  @media (forced-colors: active) {
    background: Highlight center / 6px 100% no-repeat;
  }
`;

const marksHorizontal = css`
  padding-block-end: var(--haze-space-6);
`;

const marksVertical = css`
  padding-inline-end: var(--haze-space-12);
`;

const markBase = css`
  position: absolute;
  display: flex;
  align-items: center;
  cursor: pointer;
  padding-inline: var(--haze-space-1);
`;

const markHorizontal = css`
  inset-block-start: calc((var(--haze-space-6) - 6px) / 2);
  flex-direction: column;
  transform: translateX(-50%);

  & > span:first-child {
    margin-block-start: 1px;
  }
`;

const markVertical = css`
  inset-inline-start: calc((var(--haze-space-6) - 6px) / 2);
  gap: var(--haze-space-2);
  transform: translateY(50%);
`;

const markTick = css`
  flex: none;
  width: 4px;
  height: 4px;
  border-radius: var(--haze-radius-full);
  background: var(--haze-color-text-muted);

  @media (forced-colors: active) {
    background: CanvasText;
  }
`;

const markLabel = css`
  font-size: var(--haze-text-xs);
  line-height: var(--haze-leading-normal);
  color: var(--haze-color-text-secondary);
  white-space: nowrap;
`;

const tooltipBubble = css`
  position: absolute;
  inset-block-start: calc(
    (var(--haze-space-6) - 6px) / 2 - var(--haze-space-1)
  );
  transform: translate(-50%, -100%);
${tooltipBubbleDeclarations}
  opacity: 0;
  visibility: hidden;
  transition:
    opacity var(--haze-duration-fast) var(--haze-ease),
    visibility var(--haze-duration-fast) var(--haze-ease);

  &[data-state='open'] {
    opacity: 1;
    visibility: visible;
  }

${tooltipBubbleForcedColors}
`;

const tooltipBubbleVertical = css`
  inset-block-start: auto;
  inset-inline-start: calc(
    (var(--haze-space-6) + 6px) / 2 + var(--haze-space-2)
  );
  transform: translateY(-50%);
`;

type NativeChangeHandler = ComponentPropsWithoutRef<'input'>['onChange'];

function mirrorRangeArrows(
  event: ReactKeyboardEvent<HTMLInputElement>,
  value: number,
  onChange: (value: number) => void,
  onNativeChange?: NativeChangeHandler
) {
  const el = event.currentTarget;
  if (
    el.disabled ||
    getDirection(el) !== 'rtl' ||
    (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')
  ) {
    return;
  }
  event.preventDefault();
  const step = el.step === '' || el.step === 'any' ? 1 : Number(el.step);
  const min = el.min === '' ? 0 : Number(el.min);
  const max = el.max === '' ? 100 : Number(el.max);
  const delta = event.key === 'ArrowLeft' ? step : -step;
  const next = Math.min(Math.max(value + delta, min), max);
  onChange(quantize(next));
  (onNativeChange as ((event: unknown) => void) | undefined)?.(event);
}

function normalizePair(value: number | [number, number]): [number, number] {
  const pair: [number, number] = Array.isArray(value) ? value : [value, value];
  return pair[0] <= pair[1] ? [pair[0], pair[1]] : [pair[1], pair[0]];
}

// eslint-disable-next-line react-refresh/only-export-components -- numberOr 与 SliderCore 自用的 min/max 解析同源，导出给 Slider 复用（Schedule computeDropTime 同款 suppression）
export function numberOr(raw: string | number | undefined, fallback: number): number {
  const parsed = raw === undefined ? Number.NaN : Number(raw);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function markKeyList(marks: Record<number, ReactNode> | undefined) {
  if (marks === undefined) return undefined;
  const keys = Object.keys(marks)
    .map(Number)
    .filter((key) => Number.isFinite(key))
    .sort((a, b) => a - b);
  return keys.length > 0 ? keys : undefined;
}

function nearestMark(value: number, keys: readonly number[]): number {
  let best = keys[0]!;
  let bestDistance = Math.abs(value - best);
  for (let i = 1; i < keys.length; i += 1) {
    const candidate = keys[i]!;
    const distance = Math.abs(value - candidate);
    if (distance < bestDistance) {
      best = candidate;
      bestDistance = distance;
    }
  }
  return best;
}

export default function SliderCore({
  value,
  onChange,
  onNativeChange,
  range = false,
  className,
  onKeyDown,
  'aria-label': ariaLabel,
  tooltip = false,
  tooltipFormatter,
  marks,
  vertical = false,
  step,
  onPointerDown,
  onFocus,
  onBlur,
  ref,
  ...rest
}: SliderCoreProps) {
  const [activeThumb, setActiveThumb] = useControl<number | null>(
    undefined,
    null
  );

  useEffect(() => {
    if (activeThumb === null) return;
    const hide = () => setActiveThumb(null);
    window.addEventListener('pointerup', hide);
    window.addEventListener('pointercancel', hide);
    return () => {
      window.removeEventListener('pointerup', hide);
      window.removeEventListener('pointercancel', hide);
    };
  }, [activeThumb, setActiveThumb]);

  const min = numberOr(rest.min, 0);
  const max = numberOr(rest.max, 100);
  const span = max - min;
  const percent = (raw: number) =>
    span > 0 ? Math.min(Math.max(((raw - min) / span) * 100, 0), 100) : 0;

  const markKeys = markKeyList(marks);
  const snapValue =
    step === null && markKeys !== undefined
      ? (next: number) => nearestMark(next, markKeys)
      : (next: number) => next;
  const inputStep = step === null ? 'any' : step;

  const showFor =
    (thumb: number) => (event: ReactPointerEvent<HTMLInputElement>) => {
      onPointerDown?.(event);
      if (!event.currentTarget.disabled) setActiveThumb(thumb);
    };

  const thumbProps = (thumb: number) =>
    tooltip
      ? {
          onPointerDown: showFor(thumb),
          onFocus: (event: ReactFocusEvent<HTMLInputElement>) => {
            onFocus?.(event);
            setActiveThumb(thumb);
          },
          onBlur: (event: ReactFocusEvent<HTMLInputElement>) => {
            onBlur?.(event);
            setActiveThumb(null);
          },
        }
      : { onPointerDown, onFocus, onBlur };

  const renderBubble = (thumbValue: number, thumb: number) => {
    if (!tooltip) return null;
    const open = activeThumb === thumb;
    return (
      <span
        data-slot='tooltip'
        aria-hidden='true'
        data-state={open ? 'open' : 'closed'}
        x-class={[tooltipBubble, vertical && tooltipBubbleVertical]}
        style={
          vertical
            ? { insetBlockEnd: `${percent(thumbValue)}%` }
            : { insetInlineStart: `${percent(thumbValue)}%` }
        }
      >
        {tooltipFormatter ? tooltipFormatter(thumbValue) : thumbValue}
      </span>
    );
  };

  const renderMarks = (commit: (next: number) => void) =>
    markKeys === undefined
      ? null
      : markKeys.map((mark) => (
          <span
            key={mark}
            data-slot='mark'
            x-class={[markBase, vertical ? markVertical : markHorizontal]}
            style={
              vertical
                ? { insetBlockEnd: `${percent(mark)}%` }
                : { insetInlineStart: `${percent(mark)}%` }
            }
            onClick={() => commit(mark)}
          >
            <span data-slot='mark-tick' x-class={markTick} />
            <span data-slot='mark-label' x-class={markLabel}>{marks?.[mark] ?? null}</span>
          </span>
        ));

  if (!range) {
    const single = value as number;
    const singleLabel = ariaLabel as string | undefined;
    const commit = (next: number) => onChange(snapValue(next));
    const input = (
      <input
        ref={ref}
        type='range'
        data-slot='input'
        x-class={[base, vertical && verticalInput, className]}
        value={single}
        aria-label={singleLabel}
        step={inputStep}
        onChange={(e) => {
          commit(Number(e.target.value));
          onNativeChange?.(e);
        }}
        onKeyDown={(e) => {
          onKeyDown?.(e);
          if (!e.defaultPrevented && !vertical) {
            mirrorRangeArrows(e, single, commit, onNativeChange);
          }
        }}
        {...thumbProps(0)}
        {...rest}
      />
    );
    if (!tooltip && marks === undefined && !vertical) {
      return input;
    }
    return (
      <span
        data-slot='slider'
        x-class={[
          vertical ? verticalWrapper : singleWrapper,
          marks !== undefined && (vertical ? marksVertical : marksHorizontal),
        ]}
      >
        {input}
        {renderBubble(single, 0)}
        {renderMarks(commit)}
      </span>
    );
  }

  const [low, high] = normalizePair(value);
  const thumbLabels: [string | undefined, string | undefined] = Array.isArray(
    ariaLabel
  )
    ? ariaLabel
    : [ariaLabel, ariaLabel];

  const fillStart = percent(low);
  const fillSize = percent(high) - fillStart;

  const commitLow = (next: number) =>
    onChange([Math.min(snapValue(next), high), high]);
  const commitHigh = (next: number) =>
    onChange([low, Math.max(snapValue(next), low)]);

  const commitMark = (mark: number) => {
    const snapped = snapValue(mark);
    const toLow = Math.abs(snapped - low) <= Math.abs(snapped - high);
    onChange(
      toLow
        ? [Math.min(snapped, high), high]
        : [low, Math.max(snapped, low)]
    );
  };

  const thumbKeyDown =
    (thumbValue: number, commit: (next: number) => void) =>
    (e: ReactKeyboardEvent<HTMLInputElement>) => {
      onKeyDown?.(e);
      if (!e.defaultPrevented && !vertical) {
        mirrorRangeArrows(e, thumbValue, commit, onNativeChange);
      }
    };

  return (
    <span
      data-slot='slider'
      x-class={[
        rangeWrapper,
        vertical && verticalWrapper,
        marks !== undefined && (vertical ? marksVertical : marksHorizontal),
        className,
      ]}
    >
      <span data-slot='track' x-class={[rangeRail, vertical && verticalRail]} />
      <span
        data-slot='fill'
        x-class={[rangeFill, vertical && verticalFill]}
        style={
          vertical
            ? {
                insetBlockStart: `${100 - percent(high)}%`,
                height: `${fillSize}%`,
              }
            : {
                insetInlineStart: `${fillStart}%`,
                width: `${fillSize}%`,
              }
        }
      />
      <input
        ref={ref}
        type='range'
        data-slot='input'
        x-class={[base, rangeInput, vertical && verticalInput]}
        value={low}
        aria-label={thumbLabels[0]}
        step={inputStep}
        onChange={(e) => {
          commitLow(Number(e.target.value));
          onNativeChange?.(e);
        }}
        onKeyDown={thumbKeyDown(low, commitLow)}
        {...thumbProps(0)}
        {...rest}
      />
      <input
        type='range'
        data-slot='input'
        x-class={[base, rangeInput, vertical && verticalInput]}
        value={high}
        aria-label={thumbLabels[1]}
        step={inputStep}
        onChange={(e) => {
          commitHigh(Number(e.target.value));
          onNativeChange?.(e);
        }}
        onKeyDown={thumbKeyDown(high, commitHigh)}
        {...thumbProps(1)}
        {...rest}
      />
      {renderBubble(low, 0)}
      {renderBubble(high, 1)}
      {renderMarks(commitMark)}
    </span>
  );
}

export type { SliderCoreProps };
