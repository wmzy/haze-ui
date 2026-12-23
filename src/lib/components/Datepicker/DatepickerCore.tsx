import type { ComponentPropsWithoutRef, Ref } from 'react';

import type { CalendarCellRender, CalendarPickerMode } from '../Calendar/Calendar';
import type { HazeDateAdapter } from '../../dates/adapter';

import { css } from '@linaria/core';
import { useId, useRef, useState } from 'react';

import {
  formatDateOf,
  formatWeekValue,
  getISOWeek,
  parseCivilDate,
  weekStartDate,
} from '../../utils/date-math';
import { pickerFieldInputSm } from '../../utils/field-skin';
import { FloatingPanel, useFloating, useOpenAdaptor } from '../../utils/floating';
import { panelSurfaceBare } from '../../utils/panel-skin';
import { PickerInputTrigger } from '../../utils/picker-trigger';
import { PresetRows } from '../../utils/preset-list-rows';
import { useMergedRefs } from '../../utils/refs';

import { useStrings } from '../LocaleProvider';

import Calendar from '../Calendar/Calendar';

import {
  applyTimeToCivilDate,
  formatDateTimeValue,
  normalizeTime,
  splitDateTimeValue,
  timeOf,
} from './datetime';

type DatepickerPreset = {
  label: string;
  value: string;
};

type DatepickerCoreProps = {
  value: string;
  onChange: (value: string) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  picker?: CalendarPickerMode;
  min?: string;
  max?: string;
  disabledDate?: (date: Date) => boolean;
  presets?: DatepickerPreset[];
  showTime?: boolean | { seconds?: boolean };
  format?: (date: Date) => string;
  parse?: (text: string) => Date | null;
  locale?: string;
  weekStartsOn?: 0 | 1;
  placeholder?: string;
  className?: string;
  cellRender?: CalendarCellRender;
  adapter?: HazeDateAdapter;
  ref?: Ref<HTMLInputElement>;
} & Omit<ComponentPropsWithoutRef<'div'>, 'onChange' | 'children'>;

const wrapper = css`
  position: relative;
  display: inline-block;
`;

const input = css`
  display: block;
  width: 100%;
  line-height: var(--haze-leading-normal);
  cursor: pointer;
  box-sizing: border-box;
`;


const timeRow = css`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--haze-space-2);
  padding: var(--haze-space-2) var(--haze-space-3);
  border-block-start: 1px solid var(--haze-color-border);
`;

const timeLabel = css`
  font-family: var(--haze-font-sans);
  font-size: var(--haze-text-sm);
  color: var(--haze-color-text-muted);
`;

const timeInput = css`
  appearance: none;
  line-height: var(--haze-leading-normal);
`;

export default function DatepickerCore({
  value,
  onChange,
  open,
  onOpenChange,
  picker,
  min,
  max,
  disabledDate,
  presets,
  showTime,
  format,
  parse,
  locale,
  weekStartsOn,
  cellRender,
  adapter,
  placeholder,
  className,
  ref,
  ...rest
}: DatepickerCoreProps) {
  const strings = useStrings('datepicker');
  const inputRef = useRef<HTMLInputElement>(null);
  const setInputRef = useMergedRefs(inputRef, ref);
  const panelRef = useRef<HTMLDivElement>(null);
  const panelId = useId();

  const withTime =
    (showTime === true || typeof showTime === 'object') &&
    (picker ?? 'date') === 'date';
  const withSeconds = withTime && typeof showTime === 'object' &&
    showTime.seconds === true;

  const custom = format !== undefined || parse !== undefined;
  const parsedDate = parse && value !== '' ? parse(value) : null;

  const [pendingTime, setPendingTime] = useState(() =>
    withSeconds ? '00:00:00' : '00:00'
  );

  const split = withTime && !custom ? splitDateTimeValue(value) : null;
  const parsedWeek =
    parsedDate && picker === 'week'
      ? getISOWeek(
          parsedDate.getFullYear(),
          parsedDate.getMonth(),
          parsedDate.getDate()
        )
      : null;
  const dateValue = custom
    ? parsedWeek
      ? formatWeekValue(parsedWeek.year, parsedWeek.week)
      : parsedDate
        ? formatDateOf(parsedDate)
        : ''
    : withTime
      ? (split?.date ?? '')
      : value;
  const parsedTime = custom
    ? withTime && parsedDate
      ? timeOf(parsedDate, withSeconds)
      : null
    : (split?.time ?? null);
  const timeValue =
    parsedTime === null ? pendingTime : normalizeTime(parsedTime, withSeconds);

  const serialize = (dayValue: string, time?: string) => {
    if (custom && format) {
      const day =
        (picker === 'week' && weekStartDate(dayValue)) ||
        parseCivilDate(dayValue);
      if (!day) return time !== undefined ? formatDateTimeValue(dayValue, time) : dayValue;
      return format(
        time !== undefined ? applyTimeToCivilDate(day, time) : day
      );
    }
    return time !== undefined ? formatDateTimeValue(dayValue, time) : dayValue;
  };

  const setOpen = useOpenAdaptor(open, onOpenChange);

  const floating = useFloating({
    open,
    setOpen,
    triggerRef: inputRef,
    panelRef,
    animated: true,
  });

  return (
    <div x-class={[wrapper, className]} {...rest}>
      <PickerInputTrigger
        ref={setInputRef}
        behavior={floating}
        open={open}
        controlsId={panelId}
        className={input}
        value={value}
        placeholder={placeholder ?? strings.placeholder}
      />
      <FloatingPanel
        ref={panelRef}
        behavior={floating}
        placement="bottom"
        visualClass={panelSurfaceBare}
        id={panelId}
      >
        {presets && presets.length > 0 && (
          <PresetRows
            items={presets}
            keyOf={(preset) => `${preset.label}:${preset.value}`}
            labelOf={(preset) => preset.label}
            onPick={(preset) => {
              onChange(preset.value);
              onOpenChange(false);
            }}
          />
        )}
        <Calendar
          picker={picker}
          value={dateValue}
          min={min}
          max={max}
          disabledDate={disabledDate}
          locale={locale}
          weekStartsOn={weekStartsOn}
          cellRender={cellRender}
          adapter={adapter}
          onSelect={(date) => {
            if (withTime) {
              onChange(serialize(date, timeValue));
            } else {
              onChange(serialize(date));
              onOpenChange(false);
            }
          }}
        />
        {withTime && (
          <div data-slot='footer' x-class={[timeRow]}>
            <span data-slot='label' x-class={[timeLabel]}>{strings.time}</span>
            <input
              data-slot='time-input'
              type='time'
              step={withSeconds ? 1 : undefined}
              x-class={[pickerFieldInputSm, timeInput]}
              aria-label={strings.time}
              value={timeValue}
              onChange={(e) => {
                const next =
                  e.target.value || (withSeconds ? '00:00:00' : '00:00');
                setPendingTime(next);
                if (dateValue) {
                  onChange(serialize(dateValue, next));
                }
              }}
            />
          </div>
        )}
      </FloatingPanel>
    </div>
  );
}

export type { DatepickerCoreProps, DatepickerPreset };
