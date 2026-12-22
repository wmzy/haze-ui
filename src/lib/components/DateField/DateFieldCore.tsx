import type { ComponentPropsWithoutRef, Ref } from 'react';

import type { SegmentSpec } from '../../utils/segmented-field';

import { formatDate, getDaysInMonth, parseCivilDate } from '../../utils/date-math';
import { cachedFormatter } from '../../utils/intl-cache';

import SegmentedField from '../../utils/segmented-field';

type DatePlaceholder = { year?: string; month?: string; day?: string };

type DateLabels = { year?: string; month?: string; day?: string };

type DateFieldCoreProps = {
  value: string;
  onChange: (value: string) => void;
  locale?: string;
  disabled?: boolean;
  placeholder?: DatePlaceholder;
  labels?: DateLabels;
  className?: string;
  ref?: Ref<HTMLSpanElement>;
} & Omit<ComponentPropsWithoutRef<'div'>, 'onChange'>;

const serializeDate = (values: (number | null)[]): string | null => {
  const [year, month, day] = values;
  if (year == null || month == null || day == null) return null;
  if (month < 1 || month > 12) return null;
  if (day < 1 || day > getDaysInMonth(year, month - 1)) return null;
  return formatDate(year, month - 1, day);
};

const getMonthFormatter = cachedFormatter((key: string) =>
  new Intl.DateTimeFormat(key === 'default' ? undefined : key, {
    month: 'long',
  })
);

export default function DateFieldCore({
  value,
  onChange,
  locale,
  disabled,
  placeholder,
  labels,
  className,
  ref,
  ...rest
}: DateFieldCoreProps) {
  const parsed = parseCivilDate(value);
  const values: (number | null)[] = parsed
    ? [parsed.getFullYear(), parsed.getMonth() + 1, parsed.getDate()]
    : [null, null, null];

  const monthFormatter = getMonthFormatter(locale ?? 'default');
  const segments: SegmentSpec[] = [
    {
      kind: 'numeric',
      key: 'year',
      label: labels?.year ?? 'Year',
      min: 1,
      max: 9999,
      digits: 4,
      pad: 4,
      placeholder: placeholder?.year ?? 'yyyy',
      fallback: new Date().getFullYear(),
    },
    {
      kind: 'numeric',
      key: 'month',
      label: labels?.month ?? 'Month',
      min: 1,
      max: 12,
      digits: 2,
      pad: 2,
      placeholder: placeholder?.month ?? 'mm',
      wrap: true,
      ariaValueText: (month) =>
        monthFormatter.format(new Date(2026, month - 1, 15)),
    },
    {
      kind: 'numeric',
      key: 'day',
      label: labels?.day ?? 'Day',
      min: 1,
      max: 31,
      digits: 2,
      pad: 2,
      placeholder: placeholder?.day ?? 'dd',
      wrap: true,
    },
  ];

  return (
    <SegmentedField
      ref={ref}
      data-slot='date-field'
      segments={segments}
      separators={['/', '/']}
      values={values}
      value={value}
      serialize={serializeDate}
      onChange={onChange}
      disabled={disabled}
      className={className}
      {...rest}
    />
  );
}

export type { DateFieldCoreProps, DatePlaceholder, DateLabels };
