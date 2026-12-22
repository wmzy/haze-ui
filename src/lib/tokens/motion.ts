import { css } from '@linaria/core';

export const motion = css`
  --haze-duration-fast: 120ms;
  --haze-duration-normal: 200ms;
  --haze-duration-slow: 300ms;
  --haze-ease: cubic-bezier(0.2, 0, 0, 1);
  --haze-ease-in-out: cubic-bezier(0.4, 0, 0.2, 1);

  @media (prefers-reduced-motion: reduce) {
    --haze-duration-fast: 0ms;
    --haze-duration-normal: 0ms;
    --haze-duration-slow: 0ms;
  }
`;

const PRESET_OUT_STATE = {
  fade: ['opacity: 0'],
  fadeScale: ['opacity: 0', 'transform: scale(0.97)'],
  slideUp: ['opacity: 0', 'transform: translateY(var(--haze-space-4))'],
  slideDown: [
    'opacity: 0',
    'transform: translateY(calc(-1 * var(--haze-space-4)))',
  ],
  slideLeft: ['opacity: 0', 'transform: translateX(var(--haze-space-4))'],
  slideRight: [
    'opacity: 0',
    'transform: translateX(calc(-1 * var(--haze-space-4)))',
  ],
} as const;

function kebabCase(name: string): string {
  return name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
}

function presetCss(name: keyof typeof PRESET_OUT_STATE): string {
  const slug = kebabCase(name);
  const out = `${PRESET_OUT_STATE[name].join(';\n        ')};`;
  return `
    &[data-state='open'] {
      animation: haze-motion-${slug}-in var(--haze-duration-normal)
        var(--haze-ease);
    }

    &[data-state='closed'] {
      animation: haze-motion-${slug}-out var(--haze-duration-fast)
        var(--haze-ease) forwards;
    }

    @media (prefers-reduced-motion: reduce) {
      &[data-state='open'],
      &[data-state='closed'] {
        animation: none;
      }
    }

    @keyframes haze-motion-${slug}-in {
      from {
        ${out}
      }
    }

    @keyframes haze-motion-${slug}-out {
      to {
        ${out}
      }
    }
  `;
}

export const motionPresets = {
  fade: css`${presetCss('fade')}`,
  fadeScale: css`${presetCss('fadeScale')}`,
  slideUp: css`${presetCss('slideUp')}`,
  slideDown: css`${presetCss('slideDown')}`,
  slideLeft: css`${presetCss('slideLeft')}`,
  slideRight: css`${presetCss('slideRight')}`,
} as const;

export type MotionPreset = keyof typeof motionPresets;
