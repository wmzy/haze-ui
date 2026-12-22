import type { SVGProps } from 'react';

import { Check } from '../icons';

export function CopyGlyph(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      width={14}
      height={14}
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}

// eslint-disable-next-line react-refresh/only-export-components -- 常量必须与两个 glyph 组件同文件（消费方 import { CopyFeedbackGlyph, COPIED_FEEDBACK_MS } 一站式取用）；与 Card/TagGroup 的 suppression 同款。
export const COPIED_FEEDBACK_MS = 1500;

export function CopyFeedbackGlyph({ copied }: { copied: boolean }) {
  return copied ? (
    <Check size={14} aria-hidden='true' focusable='false' />
  ) : (
    <CopyGlyph />
  );
}
