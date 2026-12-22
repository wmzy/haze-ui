import { useEffect, useRef, useState } from 'react';

export function useRemoteSearch<T extends { label: string }>(
  source: readonly T[],
  delay = 500
) {
  const [options, setOptions] = useState<T[]>(() => [...source]);
  const [loading, setLoading] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current !== null) clearTimeout(timer.current);
    },
    []
  );

  const onSearch = (query: string) => {
    setLoading(true);
    if (timer.current !== null) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setLoading(false);
      const needle = query.trim().toLowerCase();
      setOptions(
        needle === ''
          ? [...source]
          : source.filter((item) => item.label.toLowerCase().includes(needle))
      );
    }, delay);
  };

  return { options, loading, onSearch };
}
