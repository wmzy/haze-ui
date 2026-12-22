
type MatchRange = [number, number];

type MatchSegment = {
  text: string;
  match: boolean;
};

type FindMatchRangesOptions = {
  caseSensitive?: boolean;
};

export function findMatchRanges(
  text: string,
  query: string | string[],
  { caseSensitive = false }: FindMatchRangesOptions = {}
): MatchRange[] {
  const needles = (Array.isArray(query) ? query : [query])
    .map((needle) => (caseSensitive ? needle : needle.toLowerCase()))
    .filter((needle) => needle.length > 0)
    .sort((a, b) => b.length - a.length);
  if (needles.length === 0) return [];

  const haystack = caseSensitive ? text : text.toLowerCase();
  const ranges: MatchRange[] = [];

  if (needles.length === 1) {
    const needle = needles[0]!;
    let index = haystack.indexOf(needle);
    while (index !== -1) {
      ranges.push([index, index + needle.length]);
      index = haystack.indexOf(needle, index + needle.length);
    }
    return ranges;
  }

  const findFrom = (from: number): MatchRange | null => {
    for (let position = from; position < haystack.length; position += 1) {
      const hit = needles.find((needle) =>
        haystack.startsWith(needle, position)
      );
      if (hit !== undefined) return [position, position + hit.length];
    }
    return null;
  };

  let hit = findFrom(0);
  while (hit !== null) {
    ranges.push(hit);
    hit = findFrom(hit[1]);
  }
  return ranges;
}

export function splitMatchSegments(
  text: string,
  ranges: readonly MatchRange[]
): MatchSegment[] {
  const segments: MatchSegment[] = [];
  let cursor = 0;
  for (const [start, end] of ranges) {
    if (start > cursor) {
      segments.push({ text: text.slice(cursor, start), match: false });
    }
    segments.push({ text: text.slice(start, end), match: true });
    cursor = end;
  }
  if (cursor < text.length) {
    segments.push({ text: text.slice(cursor), match: false });
  }
  return segments;
}
