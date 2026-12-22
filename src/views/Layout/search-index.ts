
import rawIndex from '@/generated/search-index.json';

export type SearchEntryType = 'component' | 'page' | 'api' | 'section' | 'prop';

export type SearchEntry = {
  type: SearchEntryType;
  label: string;
  sublabel?: string;
  route: string;
  keywords?: string[];
};

export const SEARCH_INDEX = rawIndex as SearchEntry[];

export const MAX_DOC_RESULTS = 12;

export type DocHit = { entry: SearchEntry; indices: number[] };

const splitTerms = (query: string): string[] =>
  query.trim().toLowerCase().split(/\s+/).filter(Boolean);

function labelIndices(label: string, terms: readonly string[]): number[] {
  const lower = label.toLowerCase();
  const positions = new Set<number>();
  for (const term of terms) {
    const at = lower.indexOf(term);
    if (at >= 0) {
      for (let i = at; i < at + term.length; i += 1) positions.add(i);
    }
  }
  return [...positions].sort((a, b) => a - b);
}

export function searchDocs(
  index: readonly SearchEntry[],
  query: string,
  maxN: number = MAX_DOC_RESULTS
): DocHit[] {
  const terms = splitTerms(query);
  if (terms.length === 0 || maxN <= 0) return [];

  const hits: DocHit[] = [];
  for (const entry of index) {
    if (entry.type === 'component') continue;
    const fields = [
      entry.label.toLowerCase(),
      entry.sublabel?.toLowerCase() ?? '',
      ...(entry.keywords ?? []).map((keyword) => keyword.toLowerCase()),
    ];
    if (!terms.every((term) => fields.some((field) => field.includes(term)))) {
      continue;
    }
    hits.push({ entry, indices: labelIndices(entry.label, terms) });
    if (hits.length >= maxN) break;
  }
  return hits;
}
