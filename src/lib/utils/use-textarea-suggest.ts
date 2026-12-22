import type { KeyboardEvent, RefObject } from 'react';
import type { SuggestMarker } from './suggest-marker';

import { useEffect, useRef, useState } from 'react';

import { findTokenAtCaret } from './suggest-marker';


type SuggestListKeys = {
  open: boolean;
  optionCount: number;
  onCommit: (index: number) => void;
  onEscape: () => void;
};

type UseTextareaSuggestOptions = {
  enabled: boolean;
  triggers: string[];
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  value: string;
};

export function useTextareaSuggest({
  enabled,
  triggers,
  textareaRef,
  value,
}: UseTextareaSuggestOptions) {
  const [marker, setMarker] = useState<SuggestMarker | null>(null);
  const [highlightIndex, setHighlightIndex] = useState(-1);

  const markerKey = marker
    ? `${marker.trigger}:${marker.start}:${marker.query}`
    : '';

  const [prevMarkerKey, setPrevMarkerKey] = useState(markerKey);
  if (markerKey !== prevMarkerKey) {
    setPrevMarkerKey(markerKey);
    setHighlightIndex(-1);
  }

  const pendingCaretRef = useRef<number | null>(null);
  useEffect(() => {
    const caret = pendingCaretRef.current;
    if (caret === null) return;
    pendingCaretRef.current = null;
    const el = textareaRef.current;
    if (!el) return;
    el.focus();
    el.setSelectionRange(caret, caret);
  }, [value, textareaRef]);

  const syncFromCaret = (
    text: string,
    caret: number
  ): SuggestMarker | null => {
    const next = enabled ? findTokenAtCaret(text, caret, triggers) : null;
    setMarker(next);
    return next;
  };

  const stageCaretRestore = (caret: number) => {
    pendingCaretRef.current = caret;
  };

  const handleListKeyDown = (
    e: KeyboardEvent<HTMLTextAreaElement>,
    { open, optionCount, onCommit, onEscape }: SuggestListKeys
  ): boolean => {
    if (!open) return false;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightIndex((i) => Math.min(i + 1, optionCount - 1));
      return true;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightIndex((i) => Math.max(i - 1, 0));
      return true;
    }
    if (e.key === 'Enter' || e.key === 'Tab') {
      if (optionCount > 0) {
        const index =
          highlightIndex >= 0 && highlightIndex < optionCount
            ? highlightIndex
            : 0;
        e.preventDefault();
        onCommit(index);
      }
      return true;
    }
    if (e.key === 'Escape') {
      onEscape();
      return true;
    }
    return false;
  };

  return {
    marker,
    markerKey,
    setMarker,
    highlightIndex,
    syncFromCaret,
    stageCaretRestore,
    handleListKeyDown,
  };
}
