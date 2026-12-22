import { useEffect, useRef } from 'react';

export function useTitle(title: string): void {
  const entryTitleRef = useRef<string | null>(null);

  useEffect(() => {
    if (entryTitleRef.current === null) entryTitleRef.current = document.title;
    document.title = title;
  }, [title]);

  useEffect(
    () => () => {
      if (entryTitleRef.current !== null) {
        document.title = entryTitleRef.current;
      }
    },
    []
  );
}
