import type { SVGProps } from 'react';

import { css } from '@linaria/core';

export function SpinnerGlyph(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox='0 0 24 24'
      fill='none'
      xmlns='http://www.w3.org/2000/svg'
      aria-hidden='true'
      {...props}
    >
      <circle
        cx='12'
        cy='12'
        r='10'
        stroke='var(--haze-color-border)'
        strokeWidth='3'
      />
      <path
        d='M12 2a10 10 0 0 1 10 10'
        stroke='var(--haze-color-primary)'
        strokeWidth='3'
        strokeLinecap='round'
      />
    </svg>
  );
}

// eslint-disable-next-line react-refresh/only-export-components -- spin 动画类与 SpinnerGlyph 必须同文件（Toast/Spinner 一站式取用，拆分会让两个消费家族多背一个共享 css 模块登记）；与 Card/ToastContainer 的 suppression 同款。
export const spinAnimation = css`
  animation: spin 0.8s linear infinite;

  @media (prefers-reduced-motion: reduce) {
    animation-duration: 0.01ms;
    animation-iteration-count: 1;
  }

  @keyframes spin {
    from {
      transform: rotate(0deg);
    }
    to {
      transform: rotate(360deg);
    }
  }
`;
