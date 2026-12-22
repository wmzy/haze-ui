
type MaskKind = '9' | 'a' | 'A' | '*';

export type MaskToken =
  | { type: 'literal'; char: string }
  | { type: 'slot'; kind: MaskKind };

export type MaskEdit =
  | { type: 'reject'; caret: number }
  | { type: 'skip'; caret: number }
  | { type: 'edit'; value: string; caret: number };

export type MaskEditDirection = 'backward' | 'forward' | null;

const LETTER = /\p{L}/u;

function charFits(char: string, kind: MaskKind): boolean {
  switch (kind) {
    case '9':
      return char >= '0' && char <= '9';
    case 'a':
    case 'A':
      return LETTER.test(char);
    default:
      return LETTER.test(char) || (char >= '0' && char <= '9');
  }
}

function transform(char: string, kind: MaskKind): string {
  return kind === 'A' ? char.toUpperCase() : char;
}

export function parseMask(mask: string): MaskToken[] {
  const tokens: MaskToken[] = [];
  let escaped = false;
  for (const char of mask) {
    if (escaped) {
      tokens.push({ type: 'literal', char });
      escaped = false;
    } else if (char === '\\') {
      escaped = true;
    } else if (char === '9' || char === 'a' || char === 'A' || char === '*') {
      tokens.push({ type: 'slot', kind: char });
    } else {
      tokens.push({ type: 'literal', char });
    }
  }
  if (escaped) tokens.push({ type: 'literal', char: '\\' });
  return tokens;
}

type SlotLayout = {
  kinds: MaskKind[];
  literalsBefore: (string[] | undefined)[];
};

function slotLayout(tokens: MaskToken[]): SlotLayout {
  const kinds: MaskKind[] = [];
  const literalsBefore: (string[] | undefined)[] = [];
  let run: string[] | undefined;
  for (const token of tokens) {
    if (token.type === 'literal') {
      (run ??= []).push(token.char);
    } else {
      kinds.push(token.kind);
      literalsBefore.push(run);
      run = undefined;
    }
  }
  return { kinds, literalsBefore };
}

function formatWithPositions(content: string, tokens: MaskToken[]) {
  const { kinds } = slotLayout(tokens);
  const placed: string[] = [];
  let ci = 0;
  for (const kind of kinds) {
    while (ci < content.length && !charFits(content.charAt(ci), kind)) ci++;
    if (ci >= content.length) break;
    placed.push(transform(content.charAt(ci), kind));
    ci++;
  }
  let value = '';
  const slotPositions: number[] = [];
  let si = 0;
  for (const token of tokens) {
    if (token.type === 'literal') {
      if (si < placed.length) value += token.char;
      continue;
    }
    if (si >= placed.length) break;
    slotPositions.push(value.length);
    value += placed[si]!;
    si++;
  }
  return { value, slotPositions };
}

export function formatMask(content: string, mask: string): string {
  return formatWithPositions(content, parseMask(mask)).value;
}

export function unmask(value: string, mask: string): string {
  const tokens = parseMask(mask);
  let out = '';
  let vi = 0;
  for (const token of tokens) {
    if (token.type === 'literal') {
      if (value.charAt(vi) === token.char) vi++;
      continue;
    }
    if (vi >= value.length) break;
    out += value.charAt(vi);
    vi++;
  }
  return out;
}

function slotsWithin(
  tokens: MaskToken[],
  value: string,
  limit: number
): number {
  let vi = 0;
  let count = 0;
  for (const token of tokens) {
    if (token.type === 'literal') {
      if (vi < limit && value.charAt(vi) === token.char) vi++;
      continue;
    }
    if (vi >= limit || vi >= value.length) break;
    count++;
    vi++;
  }
  return count;
}

export function applyEdit(
  prev: string,
  raw: string,
  caret: number,
  mask: string,
  direction: MaskEditDirection = null
): MaskEdit {
  if (raw === prev) return { type: 'reject', caret };

  const tokens = parseMask(mask);
  const { kinds, literalsBefore } = slotLayout(tokens);

  let start = 0;
  const maxCommon = Math.min(prev.length, raw.length);
  while (start < maxCommon && prev.charAt(start) === raw.charAt(start)) {
    start++;
  }
  let endPrev = prev.length;
  let endRaw = raw.length;
  while (
    endPrev > start &&
    endRaw > start &&
    prev.charAt(endPrev - 1) === raw.charAt(endRaw - 1)
  ) {
    endPrev--;
    endRaw--;
  }
  const removed = prev.slice(start, endPrev);
  const inserted = raw.slice(start, endRaw);

  const prevContent = unmask(prev, mask);
  const at = slotsWithin(tokens, prev, start);
  const removedSlots = slotsWithin(tokens, prev, endPrev) - at;

  if (inserted.length > 0) {
    const accepted: string[] = [];
    let skipped = false;
    for (const char of inserted) {
      if (at + accepted.length >= kinds.length) break;
      const kind = kinds[at + accepted.length]!;
      if (charFits(char, kind)) {
        accepted.push(transform(char, kind));
        continue;
      }
      const literals = literalsBefore[at + accepted.length];
      if (literals?.includes(char)) {
        skipped = true;
        continue;
      }
    }
    if (accepted.length === 0 && removedSlots === 0) {
      if (skipped) {
        const pos = formatWithPositions(prevContent, tokens);
        const next =
          at < pos.slotPositions.length
            ? (pos.slotPositions[at]!)
            : pos.value.length;
        return { type: 'skip', caret: next };
      }
      return { type: 'reject', caret: start };
    }
    const content =
      prevContent.slice(0, at) +
      accepted.join('') +
      prevContent.slice(at + removedSlots);
    const pos = formatWithPositions(content, tokens);
    const lastAccepted = at + accepted.length - 1;
    const next =
      accepted.length > 0
        ? (pos.slotPositions[lastAccepted]!) + 1
        : at < pos.slotPositions.length
          ? (pos.slotPositions[at]!)
          : pos.value.length;
    return { type: 'edit', value: pos.value, caret: next };
  }

  if (removedSlots > 0) {
    const content = prevContent.slice(0, at) + prevContent.slice(at + removedSlots);
    const pos = formatWithPositions(content, tokens);
    const next =
      at < pos.slotPositions.length
        ? (pos.slotPositions[at]!)
        : pos.value.length;
    return { type: 'edit', value: pos.value, caret: next };
  }

  if (direction === 'backward' && at > 0) {
    const content = prevContent.slice(0, at - 1) + prevContent.slice(at);
    const pos = formatWithPositions(content, tokens);
    const next =
      at - 1 < pos.slotPositions.length
        ? (pos.slotPositions[at - 1]!)
        : pos.value.length;
    return { type: 'edit', value: pos.value, caret: next };
  }
  return {
    type: 'reject',
    caret: direction === 'backward' ? start + removed.length : start,
  };
}
