
export function pickerMaxCountReached(
  multiple: boolean,
  maxCount: number | undefined,
  selectedCount: number
): boolean {
  return multiple && maxCount !== undefined && selectedCount >= maxCount;
}

export function togglePickerValue<T>(
  selected: T[],
  value: T,
  maxCountReached: boolean
): T[] {
  if (selected.includes(value)) return selected.filter((v) => v !== value);
  if (maxCountReached) return selected;
  return [...selected, value];
}

export function dropLastPickerValue<T>(selected: readonly T[]): T[] {
  return selected.slice(0, -1);
}

export function pickerCommitKey<T>(
  e: { readonly key: string; preventDefault: () => void },
  site: {
    items: readonly { readonly value: T }[];
    activeIndex: number;
    onCommit: (value: T) => void;
    onClose: () => void;
    button?: boolean;
    open?: boolean;
    suppressDefaults?: boolean;
    refocus?: () => void;
  }
): boolean {
  const highlighted = site.items[site.activeIndex];
  const commit =
    e.key === 'Enter' ||
    (site.button === true && (e.key === ' ' || e.key === 'Space'));
  const gate =
    site.button === true
      ? site.open === true && highlighted
      : site.suppressDefaults === true || highlighted;
  if (commit && gate) {
    e.preventDefault();
    if (highlighted) site.onCommit(highlighted.value);
    return true;
  }
  if (e.key === 'Escape') {
    if (site.suppressDefaults === true) e.preventDefault();
    site.onClose();
    site.refocus?.();
    return true;
  }
  return false;
}

export function pickerRowDisabled(
  optionDisabled: boolean | undefined,
  maxCountReached: boolean,
  isSelected: boolean,
  isCreateRow?: boolean
): boolean {
  return (
    optionDisabled === true ||
    (maxCountReached && !isSelected && !isCreateRow)
  );
}

export function pickerShowsCreateRow(input: {
  creatable: boolean;
  loading: boolean;
  trimmedQuery: string;
  matchCount: number;
  maxCountReached: boolean;
}): boolean {
  return (
    input.creatable &&
    !input.loading &&
    input.trimmedQuery !== '' &&
    input.matchCount === 0 &&
    !input.maxCountReached
  );
}

export function labelMatchesQuery(label: string, query: string): boolean {
  const needle = query.trim().toLowerCase();
  return needle === '' || label.toLowerCase().includes(needle);
}

export function visiblePickerValues<T>(
  values: readonly T[],
  maxTagCount: number | undefined
): T[] {
  return maxTagCount === undefined
    ? (values as T[])
    : values.slice(0, Math.max(maxTagCount, 0));
}
