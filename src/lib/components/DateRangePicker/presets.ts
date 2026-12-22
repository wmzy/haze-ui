
import type { DateRangePickerPreset } from './DateRangePickerCore';

import {
  addDays,
  addMonths,
  formatDate,
  formatDateOf,
  getDaysInMonth,
} from '../../utils/date-math';

type CommonPresetLabels = {
  today: string;
  yesterday: string;
  last7Days: string;
  last30Days: string;
  thisMonth: string;
  lastMonth: string;
};

function monthBounds(year: number, month: number): [string, string] {
  return [
    formatDate(year, month, 1),
    formatDate(year, month, getDaysInMonth(year, month)),
  ];
}

export function commonRangePresets(
  labels: CommonPresetLabels,
  today: Date = new Date()
): DateRangePickerPreset[] {
  const day = (delta: number) => formatDateOf(addDays(today, delta));
  const thisMonth = monthBounds(today.getFullYear(), today.getMonth());
  const previous = addMonths(today.getFullYear(), today.getMonth(), -1);
  const lastMonth = monthBounds(previous.year, previous.month);
  return [
    { label: labels.today, range: [day(0), day(0)] },
    { label: labels.yesterday, range: [day(-1), day(-1)] },
    { label: labels.last7Days, range: [day(-6), day(0)] },
    { label: labels.last30Days, range: [day(-29), day(0)] },
    { label: labels.thisMonth, range: thisMonth },
    { label: labels.lastMonth, range: lastMonth },
  ];
}
