import { useState } from 'react';

export function useFailedSrc(src: string | undefined): [boolean, () => void] {
  const [failedSrc, setFailedSrc] = useState<string | undefined>(undefined);
  const markFailed = () => setFailedSrc(src);
  return [failedSrc !== undefined && failedSrc === src, markFailed];
}
