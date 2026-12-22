import type { Dispatch, SetStateAction } from 'react';

import { useState } from 'react';

export function usePanelQuery(
  open: boolean
): [string, Dispatch<SetStateAction<string>>] {
  const [query, setQuery] = useState('');
  if (!open && query !== '') {
    setQuery('');
  }
  return [query, setQuery];
}
