export function cachedFormatter<K, F>(
  factory: (key: K) => F
): (key: K) => F {
  const cache = new Map<K, F>();
  return (key) => {
    const cached = cache.get(key);
    if (cached !== undefined) return cached;
    const formatter = factory(key);
    cache.set(key, formatter);
    return formatter;
  };
}

function numberFormatKey(
  locale: string | undefined,
  options: Intl.NumberFormatOptions | undefined
): string {
  const entries: [string, string][] =
    options === undefined
      ? []
      : Object.entries(options)
          .filter(([, value]) => value !== undefined)
          .map(([name, value]) => [name, `${typeof value}:${String(value)}`]);
  entries.sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  return JSON.stringify({ locale, options: entries });
}

const numberFormats = new Map<string, Intl.NumberFormat>();

export function cachedNumberFormat(
  locale?: string,
  options?: Intl.NumberFormatOptions
): Intl.NumberFormat {
  const key = numberFormatKey(locale, options);
  const cached = numberFormats.get(key);
  if (cached !== undefined) return cached;
  const formatter = new Intl.NumberFormat(locale, options);
  numberFormats.set(key, formatter);
  return formatter;
}
