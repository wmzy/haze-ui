
const RANK_PREFIX = 4;
const RANK_INITIALS = 3;
const RANK_SUBSTRING = 2;
const RANK_SUBSEQUENCE = 1;
export const RANK_NONE = 0;

export const RANKS = {
  prefix: RANK_PREFIX,
  initials: RANK_INITIALS,
  substring: RANK_SUBSTRING,
  subsequence: RANK_SUBSEQUENCE,
  none: RANK_NONE,
} as const;

const WORDS = new Set([
  'action', 'approval', 'area', 'aspect', 'back', 'bar', 'block', 'bottom',
  'bread', 'box', 'call', 'card', 'chat', 'check', 'code', 'color', 'combo',
  'confirm', 'container', 'context', 'conversation', 'counter', 'crumb',
  'date', 'diff', 'dialog', 'down', 'drop', 'edit', 'file', 'group',
  'indicator', 'inline', 'input', 'list', 'log', 'markdown', 'menu',
  'message', 'model', 'navigation', 'number', 'otp', 'password', 'picker',
  'range', 'ratio', 'renderer', 'scroll', 'sheet', 'step', 'stepper',
  'streaming', 'swipe', 'tag', 'text', 'thinking', 'time', 'timeline',
  'token', 'tool', 'tooltip', 'top', 'viewer', 'virtual',
]);

type WordIndex = { initials: string; positions: number[] };

const wordIndexCache = new Map<string, WordIndex>();

function wordIndex(name: string): WordIndex {
  const cached = wordIndexCache.get(name);
  if (cached) return cached;

  const initials: string[] = [];
  const positions: number[] = [];
  let i = 0;
  while (i < name.length) {
    initials.push(name[i]!);
    positions.push(i);
    let next = -1;
    for (let end = name.length; end > i; end -= 1) {
      if (WORDS.has(name.slice(i, end))) {
        next = end;
        break;
      }
    }
    i = next > i ? next : name.length;
  }

  const result = { initials: initials.join(''), positions };
  wordIndexCache.set(name, result);
  return result;
}

function subsequenceIndices(
  haystack: string,
  needle: string
): number[] | null {
  const indices: number[] = [];
  let matched = 0;
  for (let i = 0; i < haystack.length && matched < needle.length; i += 1) {
    if (haystack[i] === needle[matched]) {
      indices.push(i);
      matched += 1;
    }
  }
  return matched === needle.length ? indices : null;
}

function spanIndices(start: number, length: number): number[] {
  return Array.from({ length }, (_, k) => start + k);
}

type CandidateMatch = { rank: number; indices: number[] };

function scoreCandidate(candidate: string, q: string): CandidateMatch | null {
  const c = candidate.toLowerCase();

  if (c.startsWith(q)) {
    return { rank: RANK_PREFIX, indices: spanIndices(0, q.length) };
  }

  const { initials, positions } = wordIndex(candidate);
  const initialHits = subsequenceIndices(initials, q);
  if (initialHits) {
    return {
      rank: RANK_INITIALS,
      indices: initialHits.map((k) => positions[k]!),
    };
  }

  const at = c.indexOf(q);
  if (at >= 0) {
    return { rank: RANK_SUBSTRING, indices: spanIndices(at, q.length) };
  }

  const seq = subsequenceIndices(c, q);
  if (seq) return { rank: RANK_SUBSEQUENCE, indices: seq };

  return null;
}

export type ComponentMatch = { name: string; rank: number; indices: number[] };

export function scoreComponent(
  name: string,
  query: string,
  aliases: readonly string[] = []
): ComponentMatch | null {
  const q = query.trim().toLowerCase();
  if (!q) return null;

  const nameMatch = scoreCandidate(name, q);
  let rank = nameMatch?.rank ?? RANK_NONE;
  let indices = nameMatch?.indices ?? [];

  for (const alias of aliases) {
    const aliasMatch = scoreCandidate(alias, q);
    if (aliasMatch && aliasMatch.rank > rank) {
      rank = aliasMatch.rank;
      indices = [];
    }
  }

  if (rank === RANK_NONE) return null;
  return { name, rank, indices };
}

export function filterComponents(
  names: readonly string[],
  query: string,
  aliases?: Readonly<Record<string, readonly string[]>>
): ComponentMatch[] {
  const q = query.trim().toLowerCase();
  if (!q) {
    return names.map((name) => ({ name, rank: RANK_NONE, indices: [] }));
  }
  const matches: ComponentMatch[] = [];
  for (const name of names) {
    const match = scoreComponent(name, q, aliases?.[name] ?? []);
    if (match) matches.push(match);
  }
  matches.sort((a, b) => b.rank - a.rank);
  return matches;
}
