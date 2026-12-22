
export function nextEnabledIndex(
  length: number,
  isDisabled: (index: number) => boolean,
  from: number,
  delta: number
): number | null {
  if (delta === 0) return null;
  let index = from + delta;
  while (index >= 0 && index < length && isDisabled(index)) {
    index += delta;
  }
  if (index < 0 || index >= length) return null;
  return index;
}
