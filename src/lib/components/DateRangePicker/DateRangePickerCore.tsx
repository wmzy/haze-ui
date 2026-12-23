import type { ReactNode } from 'react';

import type { HazeDateAdapter } from '../../dates/adapter';

import { css } from '@linaria/core';

import { pickerFieldInput } from '../../utils/field-skin';
import { PresetRows } from '../../utils/preset-list-rows';

import { useStrings } from '../LocaleProvider';

import Calendar from '../Calendar/Calendar';

type DateRangePickerPreset = {
  label: string;
  range: [string, string];
};

type DateRangePickerCoreProps = {
  startDate: string;
  endDate: string;
  onStartChange: (value: string) => void;
  onEndChange: (value: string) => void;
  separator?: ReactNode;
  months?: 1 | 2;
  disabledDate?: (date: Date) => boolean;
  presets?: DateRangePickerPreset[];
  adapter?: HazeDateAdapter;
  className?: string;
};

const container = css`
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--haze-space-2);
  font-family: var(--haze-font-sans);
`;

const stackedContainer = css`
  flex-direction: column;
  align-items: flex-start;
`;

const inputsRow = css`
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--haze-space-2);
`;

const panel = css`
  margin-block-start: var(--haze-space-2);
  box-sizing: border-box;
  border: 1px solid var(--haze-color-border);
  border-radius: var(--haze-radius-lg);
  background: var(--haze-color-bg);
  box-shadow: var(--haze-shadow-md);
  max-width: 100%;
`;

const input = css`
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const sep = css`
  color: var(--haze-color-text-muted);
  font-size: var(--haze-text-sm);
`;


export default function DateRangePickerCore({
  startDate,
  endDate,
  onStartChange,
  onEndChange,
  separator = '–',
  months = 1,
  disabledDate,
  presets,
  adapter,
  className,
}: DateRangePickerCoreProps) {
  const strings = useStrings('dateRangePicker');

  const handleCalendarSelect = (date: string) => {
    if (!startDate || endDate) {
      onStartChange(date);
      onEndChange('');
    } else if (date < startDate) {
      onStartChange(date);
    } else {
      onEndChange(date);
    }
  };

  const hasPresets = presets !== undefined && presets.length > 0;

  const inputs = (
    <>
      <input
        data-slot='start-input'
        type="date"
        x-class={[pickerFieldInput, input]}
        aria-label={strings.startDate}
        value={startDate}
        onChange={(e) => onStartChange(e.target.value)}
      />
      <span data-slot='separator' x-class={[sep]}>{separator}</span>
      <input
        data-slot='end-input'
        type="date"
        x-class={[pickerFieldInput, input]}
        aria-label={strings.endDate}
        value={endDate}
        onChange={(e) => onEndChange(e.target.value)}
      />
    </>
  );

  if (months !== 2 && !hasPresets) {
    return (
      <div data-slot='date-range-picker' x-class={[container, className]}>
        {inputs}
      </div>
    );
  }

  return (
    <div data-slot='date-range-picker' x-class={[container, stackedContainer, className]}>
      <div data-slot='inputs' x-class={[inputsRow]}>{inputs}</div>
      <div data-slot='panel' x-class={[panel]}>
        {hasPresets && (
          <PresetRows
            items={presets}
            keyOf={(preset) => `${preset.label}:${preset.range.join('~')}`}
            labelOf={(preset) => preset.label}
            onPick={(preset) => {
              onStartChange(preset.range[0]);
              onEndChange(preset.range[1]);
            }}
          />
        )}
        {months === 2 && (
          <Calendar
            months={2}
            rangeStart={startDate}
            rangeEnd={endDate}
            disabledDate={disabledDate}
            adapter={adapter}
            onSelect={handleCalendarSelect}
          />
        )}
      </div>
    </div>
  );
}

export type { DateRangePickerCoreProps, DateRangePickerPreset };
