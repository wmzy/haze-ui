import { useEffect, useRef } from 'react';

export function usePrevious<T>(value: T): T | undefined {
  const ref = useRef<T | undefined>(undefined);
  // eslint-disable-next-line react-hooks/refs -- usePrevious intentionally reads the previous committed value during render; the effect updates it after commit.
  const prev = ref.current;
  useEffect(() => {
    ref.current = value;
  }, [value]);
  return prev;
}
