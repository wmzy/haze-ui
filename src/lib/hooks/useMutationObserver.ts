import type { RefCallback } from 'react';

import { useEffect, useMemo, useRef, useState } from 'react';

type UseMutationObserverOptions = MutationObserverInit & {
  enabled?: boolean;
};

type UseMutationObserverResult = [
  ref: RefCallback<Element>,
  records: MutationRecord[],
];

const EMPTY: MutationRecord[] = [];

export function useMutationObserver(
  callback: MutationCallback | null | undefined,
  options: UseMutationObserverOptions
): UseMutationObserverResult {
  const { enabled = true, ...observerInit } = options;

  const [records, setRecords] = useState<MutationRecord[]>(EMPTY);
  const observerRef = useRef<MutationObserver | null>(null);
  const callbackRef = useRef(callback);
  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  const ref: RefCallback<Element> = useMemo(
    () => (node) => {
      observerRef.current?.disconnect();
      observerRef.current = null;

      if (!node || !enabled || typeof globalThis.MutationObserver !== 'function') {
        return;
      }

      const observer = new globalThis.MutationObserver((recordList, obs) => {
        setRecords(recordList);
        callbackRef.current?.(recordList, obs);
      });
      observer.observe(node, observerInit);
      observerRef.current = observer;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 这些是 MutationObserverInit 的全部字段
    [
      enabled,
      observerInit.subtree,
      observerInit.childList,
      observerInit.attributes,
      observerInit.characterData,
      observerInit.attributeFilter,
      observerInit.attributeOldValue,
      observerInit.characterDataOldValue,
    ]
  );

  useEffect(() => {
    if (!enabled) {
      observerRef.current?.disconnect();
      observerRef.current = null;
    }
  }, [enabled]);

  return [ref, records];
}

export type { UseMutationObserverOptions, UseMutationObserverResult };
