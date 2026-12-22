import type { ReactElement, ReactNode } from 'react';

import { Children, Fragment, cloneElement, isValidElement } from 'react';

import { reactNodeText } from '../../utils/text';

export type CommandItemLikeProps = {
  value?: string;
  keywords?: readonly string[];
  children?: ReactNode;
};

type FuzzyMatch = {
  matched: boolean;
  score: number;
};

const SCORE_MATCH = 16;
const SCORE_CONSECUTIVE = 12;
const SCORE_WORD_START = 8;
const SCORE_PREFIX = 12;
const PENALTY_GAP = 2;
const PENALTY_GAP_MAX = 12;

const WORD_SEPARATORS = new Set([' ', '\t', '/', '-', '_', '.', ':']);

function isWordStart(text: string, index: number): boolean {
  if (index === 0) return true;
  const prev = text.charAt(index - 1);
  if (WORD_SEPARATORS.has(prev)) return true;
  const current = text.charAt(index);
  return current !== current.toLowerCase() && prev === prev.toLowerCase();
}

export function fuzzyMatch(query: string, text: string): FuzzyMatch {
  if (query === '') return { matched: true, score: 0 };
  const needle = query.toLowerCase();
  const haystack = text.toLowerCase();
  let score = 0;
  let cursor = 0;
  let prev = -2;
  for (let qi = 0; qi < needle.length; qi++) {
    const found = haystack.indexOf(needle.charAt(qi), cursor);
    if (found === -1) return { matched: false, score: 0 };
    let charScore = SCORE_MATCH;
    if (found === prev + 1) charScore += SCORE_CONSECUTIVE;
    if (isWordStart(text, found)) charScore += SCORE_WORD_START;
    if (qi === 0 && found === 0) charScore += SCORE_PREFIX;
    const gap = found - cursor;
    if (gap > 0) charScore -= Math.min(PENALTY_GAP_MAX, gap * PENALTY_GAP);
    score += charScore;
    prev = found;
    cursor = found + 1;
  }
  return { matched: true, score };
}

export function commandItemText(node: ReactNode): string {
  return reactNodeText(node);
}

export function commandItemScore(
  props: CommandItemLikeProps,
  query: string
): number | null {
  if (query === '') return 0;
  let best: number | null = null;
  const candidates = [props.value ?? commandItemText(props.children)];
  for (const keyword of props.keywords ?? []) candidates.push(keyword);
  for (const candidate of candidates) {
    const { matched, score } = fuzzyMatch(query, candidate);
    if (matched && (best === null || score > best)) best = score;
  }
  return best;
}

export function isCommandItemElement(
  node: ReactNode,
  itemComponent: unknown
): node is ReactElement<CommandItemLikeProps> {
  return isValidElement(node) && node.type === itemComponent;
}

export function flattenCommandChildren(children: ReactNode): ReactNode[] {
  return Children.toArray(children).flatMap((child) => {
    if (isValidElement<{ children?: ReactNode }>(child) && child.type === Fragment) {
      const prefix = child.key ?? '';
      return flattenCommandChildren(child.props.children).map((descendant) =>
        isValidElement(descendant)
          ? cloneElement(descendant, { key: `${prefix}/${descendant.key ?? ''}` })
          : descendant
      );
    }
    return [child];
  });
}

export function orderCommandChildren(
  flatChildren: ReactNode[],
  itemComponent: unknown,
  shouldFilter: boolean,
  query: string
): ReactNode[] {
  if (!shouldFilter || query === '') return flatChildren;
  const ranked: { child: ReactNode; score: number; index: number }[] = [];
  flatChildren.forEach((child, index) => {
    if (!isCommandItemElement(child, itemComponent)) return;
    const score = commandItemScore(child.props, query);
    if (score !== null) ranked.push({ child, score, index });
  });
  ranked.sort((a, b) => b.score - a.score || a.index - b.index);
  let cursor = 0;
  return flatChildren.map((child) =>
    isCommandItemElement(child, itemComponent)
      ? ranked[cursor++]?.child ?? null
      : child
  );
}

export function collectCommandItems(
  children: ReactNode,
  itemComponent: unknown
): ReactElement<CommandItemLikeProps>[] {
  return Children.toArray(children).flatMap((child) => {
    if (!isValidElement<CommandItemLikeProps>(child)) return [];
    if (child.type === itemComponent) return [child];
    return collectCommandItems(child.props.children, itemComponent);
  });
}
