import type {
  KeyboardEvent as ReactKeyboardEvent,
  ReactNode,
  Ref,
} from 'react';

import { css } from '@linaria/core';
import { useRef } from 'react';

import { axisMove, axisMoveTarget } from '../../utils/axis-traversal';
import { getDirection } from '../../utils/direction';
import { focusRingVisible } from '../../utils/focus-ring';
import { useCallbackRef } from '../../utils/refs';

import { sizes } from './segmented-styles';

type SegmentedOption =
  | string
  | { value: string; label: ReactNode; disabled?: boolean };

type SegmentedCoreProps = {
  options: SegmentedOption[];
  value: string;
  onChange: (value: string) => void;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  ref?: Ref<HTMLButtonElement>;
};

const container = css`
  display: inline-flex;
  background: var(--haze-color-bg-muted);
  border-radius: var(--haze-radius-md);
  padding: 2px;
  gap: 2px;
  font-family: var(--haze-font-sans);
  overflow-x: auto;
`;

const btn = css`
  border: none;
  border-radius: var(--haze-radius-sm);
  background: transparent;
  color: var(--haze-color-text-secondary);
  cursor: pointer;
  font-family: var(--haze-font-sans);
  font-weight: var(--haze-weight-medium);
  min-height: var(--haze-space-6);
  transition: background var(--haze-duration-fast), color var(--haze-duration-fast);
  white-space: nowrap;

  &:hover:not(:disabled) {
    color: var(--haze-color-text);
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }


  @media (forced-colors: active) {
    outline: 1px solid CanvasText;
    outline-offset: -1px;

    &:focus-visible {
      outline-offset: -2px;
    }

    &:disabled {
      opacity: 1;
      color: GrayText;
      outline-color: GrayText;
    }
  }
`;

const activeBtn = css`
  background: var(--haze-color-bg);
  color: var(--haze-color-text);
  box-shadow: var(--haze-shadow-sm);

  @media (forced-colors: active) {
    background: Highlight;
    color: HighlightText;
  }
`;

function normalize(option: SegmentedOption) {
  if (typeof option === 'string')
    return { value: option, label: option, disabled: false };
  return option;
}

export default function SegmentedCore({
  options,
  value,
  onChange,
  size = 'md',
  className,
  ref,
}: SegmentedCoreProps) {
  const groupRef = useRef<HTMLDivElement | null>(null);

  const attachStop = useCallbackRef(ref);

  const selectedIndex = options.findIndex(
    (opt) => normalize(opt).value === value
  );
  const stopIndex =
    selectedIndex >= 0 && !normalize(options[selectedIndex]!).disabled
      ? selectedIndex
      : Math.max(0, options.findIndex((opt) => !normalize(opt).disabled));

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const stops = Array.from(
      groupRef.current?.querySelectorAll<HTMLButtonElement>(
        "[data-slot='segment']"
      ) ?? []
    );
    if (stops.length === 0) return;
    const move = axisMove(event.key, 'horizontal', getDirection(groupRef.current));
    if (!move) return;
    const target = axisMoveTarget(move, {
      current: stops.findIndex((stop) =>
        stop.contains(document.activeElement)
      ),
      length: stops.length,
      isFocusable: (index) => stops[index]?.disabled !== true,
      entry: stopIndex,
    });

    event.preventDefault();
    const stop = stops[target];
    const option = options[target];
    if (!stop || !option) return;
    stop.focus();
    onChange(normalize(option).value);
  };

  return (
    <div
      ref={groupRef}
      data-slot='segmented'
      x-class={[container, sizes[size], className]}
      role="group"
      onKeyDown={handleKeyDown}
    >
      {options.map((opt, index) => {
        const { value: val, label, disabled } = normalize(opt);
        return (
          <button
            key={val}
            data-slot='segment'
            ref={index === stopIndex ? attachStop : undefined}
            type="button"
            tabIndex={index === stopIndex ? 0 : -1}
            x-class={[btn, focusRingVisible, value === val && activeBtn]}
            disabled={disabled}
            onClick={() => onChange(val)}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}

export type { SegmentedCoreProps, SegmentedOption };
