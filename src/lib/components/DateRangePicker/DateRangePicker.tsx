import type { ReactNode } from 'react';
import type { ControlOrValue } from 'react-use-control';

import type { HazeDateAdapter } from '../../dates/adapter';

import type { DateRangePickerPreset } from './DateRangePickerCore';

import { useControl } from 'react-use-control';

import { useConfigDefaults } from '../ConfigProvider/useConfigDefaults';
import { useStrings } from '../LocaleProvider';

import DateRangePickerCore from './DateRangePickerCore';

import { commonRangePresets } from './presets';

type DateRangePickerPresets =
  | 'common'
  | readonly ('common' | DateRangePickerPreset)[];

type DateRangePickerProps = {
  startDate?: ControlOrValue<string>;
  endDate?: ControlOrValue<string>;
  onStartChange?: (value: string) => void;
  onEndChange?: (value: string) => void;
  separator?: ReactNode;
  months?: 1 | 2;
  disabledDate?: (date: Date) => boolean;
  presets?: DateRangePickerPresets;
  adapter?: HazeDateAdapter;
  className?: string;
};

type CommonPresetLabelsView = {
  today: string;
  yesterday: string;
  last7Days: string;
  last30Days: string;
  thisMonth: string;
  lastMonth: string;
};

function resolvePresets(
  presets: DateRangePickerPresets | undefined,
  labels: CommonPresetLabelsView
): DateRangePickerPreset[] | undefined {
  if (presets === undefined) return undefined;
  const specs: readonly ('common' | DateRangePickerPreset)[] =
    presets === 'common' ? ['common'] : presets;
  const rows: DateRangePickerPreset[] = [];
  for (const spec of specs) {
    if (spec === 'common') {
      rows.push(...commonRangePresets(labels));
    } else {
      rows.push(spec);
    }
  }
  return rows;
}

export default function DateRangePicker({
  startDate: startDateControl,
  endDate: endDateControl,
  onStartChange,
  onEndChange,
  separator,
  months,
  disabledDate,
  presets,
  adapter,
  className,
}: DateRangePickerProps) {
  const [startDate, setStartDate] = useControl(
    startDateControl,
    ''
  );
  const [endDate, setEndDate] = useControl(
    endDateControl,
    ''
  );
  const strings = useStrings('dateRangePicker');
  const config = useConfigDefaults('Datepicker');

  return (
    <DateRangePickerCore
      startDate={startDate}
      endDate={endDate}
      onStartChange={(next) => {
        setStartDate(next);
        onStartChange?.(next);
      }}
      onEndChange={(next) => {
        setEndDate(next);
        onEndChange?.(next);
      }}
      separator={separator}
      months={months}
      disabledDate={disabledDate}
      adapter={adapter ?? config.adapter}
      presets={resolvePresets(presets, {
        today: strings.presetToday,
        yesterday: strings.presetYesterday,
        last7Days: strings.presetLast7Days,
        last30Days: strings.presetLast30Days,
        thisMonth: strings.presetThisMonth,
        lastMonth: strings.presetLastMonth,
      })}
      className={className}
    />
  );
}

export type { DateRangePickerProps, DateRangePickerPresets };
