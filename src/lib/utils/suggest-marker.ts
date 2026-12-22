
export type SuggestMarker = {
  trigger: string;
  start: number;
  end: number;
  query: string;
};

export function findTokenAtCaret(
  text: string,
  caret: number,
  triggers: string[]
): SuggestMarker | null {
  const head = Math.min(caret, text.length);
  for (let i = head - 1; i >= 0; i -= 1) {
    const ch = text[i];
    if (ch === undefined) return null;
    if (/\s/.test(ch)) return null;
    const before = i > 0 ? text[i - 1] : undefined;
    if (triggers.includes(ch) && (before === undefined || /\s/.test(before))) {
      return {
        trigger: ch,
        start: i,
        end: head,
        query: text.slice(i + 1, head),
      };
    }
  }
  return null;
}

export function spliceToken(
  text: string,
  marker: SuggestMarker,
  insertion: string
): { text: string; caret: number } {
  const end = Math.min(marker.end, text.length);
  return {
    text: text.slice(0, marker.start) + insertion + text.slice(end),
    caret: marker.start + insertion.length,
  };
}

export const suggestOptionId = (listboxId: string, index: number) =>
  `${listboxId}-option-${index}`;
