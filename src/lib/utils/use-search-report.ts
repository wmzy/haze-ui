import { useEffect, useRef } from 'react';

export function useSearchReport(
  onSearch: ((query: string) => void) | undefined,
  query: string
): void {
  const onSearchRef = useRef(onSearch);
  useEffect(() => {
    onSearchRef.current = onSearch;
  }, [onSearch]);
  const reportedQueryRef = useRef(query);
  useEffect(() => {
    if (reportedQueryRef.current === query) return;
    reportedQueryRef.current = query;
    onSearchRef.current?.(query);
  }, [query]);
}
