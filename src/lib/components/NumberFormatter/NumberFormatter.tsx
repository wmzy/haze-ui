import type { ComponentPropsWithoutRef } from 'react';

import { cachedNumberFormat } from '../../utils/intl-cache';

type NumberFormatterProps = {
  value: number;
  formatOptions?: Intl.NumberFormatOptions;
  locale?: string;
  prefix?: string;
  suffix?: string;
} & Omit<ComponentPropsWithoutRef<'span'>, 'children' | 'prefix'>;

export default function NumberFormatter({
  value,
  formatOptions,
  locale,
  prefix,
  suffix,
  ...rest
}: NumberFormatterProps) {
  const text = cachedNumberFormat(locale, formatOptions).format(value);
  return (
    <span data-slot='number-formatter' {...rest}>
      {prefix}
      {text}
      {suffix}
    </span>
  );
}

export type { NumberFormatterProps };
