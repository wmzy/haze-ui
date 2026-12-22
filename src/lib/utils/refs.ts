import type { Ref } from 'react';

import { useMemo } from 'react';

function mergeRefs<T>(
  ...refs: (Ref<T> | undefined)[]
): (node: T | null) => void {
  return (node) => {
    for (const ref of refs) {
      if (!ref) continue;
      if (typeof ref === 'function') {
        ref(node);
      } else {
        ref.current = node;
      }
    }
  };
}

function useMergedRefs<T>(
  first: Ref<T> | undefined,
  second?: Ref<T>,
  third?: Ref<T>
): (node: T | null) => void {
  return useMemo(() => mergeRefs(first, second, third), [first, second, third]);
}

function useCallbackRef<T>(ref: Ref<T> | undefined): (node: T | null) => void {
  return useMergedRefs(ref);
}

export { mergeRefs, useCallbackRef, useMergedRefs };
