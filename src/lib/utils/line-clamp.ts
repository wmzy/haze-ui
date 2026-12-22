import type { CSSProperties } from 'react';

export const lineClampStyle = (lines: number): CSSProperties => ({
  display: '-webkit-box',
  // eslint-disable-next-line @typescript-eslint/no-deprecated
  WebkitBoxOrient: 'vertical',
  WebkitLineClamp: lines,
  overflow: 'hidden',
});
