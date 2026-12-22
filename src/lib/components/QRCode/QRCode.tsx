import type { ComponentPropsWithoutRef } from 'react';

import { useMemo } from 'react';

import { create } from 'qrcode';

import { css } from '@linaria/core';

type QRCodeLevel = 'L' | 'M' | 'Q' | 'H';

type QRCodeProps = {
  value: string;
  size?: number;
  level?: QRCodeLevel;
  bordered?: boolean;
  modulesColor?: string;
  bgColor?: string;
} & Omit<ComponentPropsWithoutRef<'div'>, 'children'>;

const wrapper = css`
  display: inline-flex;
  font-family: var(--haze-font-sans);
`;

const borderedStyle = css`
  padding: var(--haze-space-2);
  border: 1px solid var(--haze-color-border);
  border-radius: var(--haze-radius-md);
`;

function modulesToPath(modules: { size: number; get(row: number, col: number): number }): string {
  let d = '';
  for (let row = 0; row < modules.size; row += 1) {
    for (let col = 0; col < modules.size; col += 1) {
      if (modules.get(row, col)) d += `M${col} ${row}h1v1z`;
    }
  }
  return d;
}

export default function QRCode({
  value,
  size = 128,
  level = 'M',
  bordered = true,
  modulesColor = 'var(--haze-color-text)',
  bgColor = 'var(--haze-color-bg)',
  className,
  ...rest
}: QRCodeProps) {
  const modules = useMemo(
    () => create(value, { errorCorrectionLevel: level }).modules,
    [value, level]
  );
  const path = useMemo(() => modulesToPath(modules), [modules]);

  return (
    <div data-slot="qrcode" x-class={[wrapper, bordered && borderedStyle, className]} {...rest}>
      <svg
        data-slot="img"
        width={size}
        height={size}
        viewBox={`0 0 ${modules.size} ${modules.size}`}
        shapeRendering="crispEdges"
        role="img"
        aria-label={value}
      >
        <rect width={modules.size} height={modules.size} fill={bgColor} />
        <path d={path} fill={modulesColor} />
      </svg>
    </div>
  );
}

export type { QRCodeProps, QRCodeLevel };
