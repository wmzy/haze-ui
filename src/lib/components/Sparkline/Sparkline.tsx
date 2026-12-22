import type { ComponentPropsWithoutRef } from 'react';

import { base, colorStrokes, colorFills } from './sparkline-styles';

type SparklineProps = {
  data: readonly number[];
  width?: number;
  height?: number;
  variant?: 'line' | 'area';
  color?: 'default' | 'primary' | 'success' | 'warning' | 'danger' | 'info';
  className?: string;
} & Omit<ComponentPropsWithoutRef<'svg'>, 'children' | 'color'>;

const VIEW = 100;
const Y_PAD = 8;
const MIN_POINTS = 2;

function buildLinePath(data: readonly number[]): string {
  const min = Math.min(...data);
  const max = Math.max(...data);
  const span = max - min;
  const last = data.length - 1;
  return data
    .map((value, index) => {
      const x = (index / last) * VIEW;
      const y =
        span === 0
          ? VIEW / 2
          : VIEW - Y_PAD - ((value - min) / span) * (VIEW - Y_PAD * 2);
      return `${index === 0 ? 'M' : 'L'}${x.toFixed(2)} ${y.toFixed(2)}`;
    })
    .join(' ');
}

function buildAreaPath(linePath: string): string {
  const bottom = VIEW.toFixed(2);
  return `${linePath} L${bottom} ${bottom} L0.00 ${bottom} Z`;
}

export default function Sparkline({
  data,
  width = 96,
  height = 28,
  variant = 'line',
  color = 'primary',
  className,
  ...rest
}: SparklineProps) {
  const label = rest['aria-label'];
  const labelledBy = rest['aria-labelledby'];
  const labeled =
    (typeof label === 'string' && label.length > 0) ||
    (typeof labelledBy === 'string' && labelledBy.length > 0);
  const hasPlot = data.length >= MIN_POINTS;
  const linePath = hasPlot ? buildLinePath(data) : '';

  return (
    <svg
      {...rest}
      data-slot='sparkline'
      x-class={[base, className]}
      width={width}
      height={height}
      viewBox={`0 0 ${VIEW} ${VIEW}`}
      preserveAspectRatio='none'
      role={labeled ? 'img' : rest.role}
      aria-hidden={labeled ? undefined : true}
    >
      {hasPlot && variant === 'area' && (
        <path d={buildAreaPath(linePath)} x-class={[colorFills[color]]} stroke='none' />
      )}
      {hasPlot && (
        <path
          d={linePath}
          x-class={[colorStrokes[color]]}
          fill='none'
          stroke-width='2'
          stroke-linecap='round'
          stroke-linejoin='round'
          vector-effect='non-scaling-stroke'
        />
      )}
    </svg>
  );
}

export type { SparklineProps };
