import type { RefCallback } from 'react';

import { useCallback, useMemo, useRef } from 'react';

function readablePx(value: string): number {
  const parsed = parseFloat(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

function readableLineHeight(computed: CSSStyleDeclaration): number {
  const line = readablePx(computed.lineHeight);
  if (line > 0) return line;
  return readablePx(computed.fontSize) * 1.5;
}

type UseAutosizeTextareaOptions = {
  maxRows?: number;
};

type UseAutosizeTextareaResult = {
  ref: RefCallback<HTMLTextAreaElement>;
  resize: () => void;
  reset: () => void;
};

export function useAutosizeTextarea({
  maxRows,
}: UseAutosizeTextareaOptions = {}): UseAutosizeTextareaResult {
  const nodeRef = useRef<HTMLTextAreaElement | null>(null);

  const setNode = useCallback((node: HTMLTextAreaElement | null) => {
    nodeRef.current = node;
  }, []);

  const resize = useCallback(() => {
    const el = nodeRef.current;
    if (!el) return;
    el.style.height = 'auto';
    let height = el.scrollHeight;
    if (maxRows) {
      const computed = getComputedStyle(el);
      const linePx = readableLineHeight(computed);
      if (linePx > 0) {
        const padY =
          readablePx(computed.paddingTop) + readablePx(computed.paddingBottom);
        height = Math.min(height, maxRows * linePx + padY);
      }
    }
    el.style.height = `${height}px`;
  }, [maxRows]);

  const reset = useCallback(() => {
    const el = nodeRef.current;
    if (el) el.style.height = 'auto';
  }, []);

  return useMemo(
    () => ({ ref: setNode, resize, reset }),
    [setNode, resize, reset]
  );
}

export type { UseAutosizeTextareaOptions, UseAutosizeTextareaResult };
