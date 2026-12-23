import type { ComponentPropsWithoutRef, KeyboardEvent, Ref } from 'react';
import type { ControlOrValue } from 'react-use-control';

import { useRef } from 'react';

import { getDirection } from '../../utils/direction';
import { nextGridRovingAction } from '../../utils/grid-roving';
import { NativeHiddenFields } from '../../utils/native-form';
import { mergeRefs } from '../../utils/refs';
import { formatTimeValue, parseTimeValue } from '../../utils/time-math';
import { useControlledValue } from '../../utils/use-controlled-value';

import { timeGridBase, timeGridButton, timeGridButtonSelected } from './time-grid-styles';

type TimeGridClassNames = {
  root?: string;
  cell?: string;
};

type TimeGridProps = {
  value?: ControlOrValue<string>;
  onChange?: (value: string) => void;
  from?: string;
  to?: string;
  step?: number;
  disabledValues?: readonly string[];
  columns?: number;
  formatLabel?: (value: string) => string;
  name?: string;
  classNames?: TimeGridClassNames;
  className?: string;
  ref?: Ref<HTMLButtonElement>;
} & Omit<ComponentPropsWithoutRef<'div'>, 'children' | 'onChange'>;

const DEFAULT_FROM = '00:00';
const DEFAULT_TO = '23:00';
const DEFAULT_STEP = 60;
const DEFAULT_COLUMNS = 4;

function parseTimeMinutes(value: string): number | null {
  const trimmed = value.trim();
  if (!/^\d{1,2}:\d{2}$/.test(trimmed)) return null;
  const parts = parseTimeValue(trimmed);
  return parts === null ? null : parts.hour * 60 + parts.minute;
}

function formatMinutes(total: number): string {
  return formatTimeValue(
    {hour: Math.floor(total / 60), minute: total % 60, second: 0},
    'HH:mm'
  );
}

function buildSlots(from: string, to: string, step: number): string[] {
  const fromMinutes = parseTimeMinutes(from);
  const toMinutes = parseTimeMinutes(to);
  if (fromMinutes === null || toMinutes === null || fromMinutes > toMinutes || step <= 0) {
    return [];
  }
  const slots: string[] = [];
  for (let minutes = fromMinutes; minutes <= toMinutes; minutes += step) {
    slots.push(formatMinutes(minutes));
  }
  return slots;
}

export default function TimeGrid({
  value: valueControl,
  onChange,
  from = DEFAULT_FROM,
  to = DEFAULT_TO,
  step = DEFAULT_STEP,
  disabledValues,
  columns = DEFAULT_COLUMNS,
  formatLabel,
  name,
  classNames,
  className,
  style,
  ref,
  ...rest
}: TimeGridProps) {
  const [value, commit] = useControlledValue(valueControl, '', onChange);

  const slots = buildSlots(from, to, step);
  const disabled = new Set(disabledValues);
  const safeColumns = Math.max(1, Math.floor(columns));

  const firstEnabled = slots.findIndex((slot) => !disabled.has(slot));
  const selectedIndex = slots.indexOf(value);
  const stopIndex =
    selectedIndex >= 0 && !disabled.has(value)
      ? selectedIndex
      : firstEnabled >= 0
        ? firstEnabled
        : 0;

  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const handleKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    const action = nextGridRovingAction(
      event.key,
      index,
      getDirection(event.currentTarget) === 'rtl',
      {
        columns: safeColumns,
        count: slots.length,
        isDisabled: (i) => disabled.has(slots[i]!),
        homeEnd: 'group',
      }
    );
    if (action === null || action.type === 'page') return;
    event.preventDefault();
    if (action.type !== 'move' || action.target === index) return;
    const next = slots[action.target]!;
    commit(next);
    buttonRefs.current[action.target]?.focus();
  };

  const setNode = (index: number) => (node: HTMLButtonElement | null) => {
    buttonRefs.current[index] = node;
  };

  return (
    <>
      <div
        role='radiogroup'
        data-slot='time-grid'
        x-class={[timeGridBase, className, classNames?.root]}
        style={{
          gridTemplateColumns: `repeat(${safeColumns}, minmax(0, 1fr))`,
          ...style,
        }}
        {...rest}
      >
        {/* eslint-disable-next-line react-hooks/refs -- mergeRefs composes slot refs for JSX attachment only; no .current is read during render. */}
        {slots.map((slot, index) => (
          <button
            key={slot}
            ref={
              index === stopIndex
                ? mergeRefs(setNode(index), ref)
                : setNode(index)
            }
            type='button'
            role='radio'
            aria-checked={slot === value}
            data-slot='cell'
            data-selected={slot === value}
            disabled={disabled.has(slot)}
            tabIndex={index === stopIndex ? 0 : -1}
            onClick={() => commit(slot)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            x-class={[
              timeGridButton,
              slot === value && timeGridButtonSelected,
              classNames?.cell,
            ]}
          >
            {formatLabel ? formatLabel(slot) : slot}
          </button>
        ))}
      </div>
      <NativeHiddenFields name={name} values={value === '' ? [] : [value]} />
    </>
  );
}

export type { TimeGridProps, TimeGridClassNames };

