import type { ComponentPropsWithoutRef, ReactNode, Ref } from 'react';
import type { StatusColor } from '../../utils/status-skin';

import { useId } from 'react';

import { meterFill } from '../../utils/meter-skin';

import {
  root as rootClass,
  header as headerClass,
  label as labelClass,
  value as valueClass,
  track as trackClass,
  trackSizes,
  bar as barClass,
} from './meter-styles';

type MeterThreshold = {
  at: number;
  color?: MeterTone;
};

type MeterTone = StatusColor;

type MeterClassNames = {
  root?: string;
  header?: string;
  label?: string;
  value?: string;
  track?: string;
  bar?: string;
};

type MeterOwnProps = {
  value: number;
  min?: number;
  max?: number;
  thresholds?: MeterThreshold[];
  label?: ReactNode;
  showValue?: boolean;
  size?: 'sm' | 'md' | 'lg';
  classNames?: MeterClassNames;
};

type MeterProps = MeterOwnProps & {
  className?: string;
  ref?: Ref<HTMLDivElement>;
} & Omit<ComponentPropsWithoutRef<'div'>, keyof MeterOwnProps | 'className' | 'children'>;

function resolveColor(
  value: number,
  thresholds: readonly MeterThreshold[],
): MeterTone {
  let color: MeterTone = 'primary';
  for (const threshold of [...thresholds].sort((a, b) => a.at - b.at)) {
    if (value < threshold.at) break;
    color = threshold.color ?? 'primary';
  }
  return color;
}

export default function Meter({
  value,
  min = 0,
  max = 100,
  thresholds = [],
  label,
  showValue = false,
  size = 'md',
  classNames,
  className,
  ref,
  ...rest
}: MeterProps) {
  const labelId = useId();
  const clamped = Math.min(max, Math.max(min, value));
  const scale = max - min;
  const percent = scale > 0 ? ((clamped - min) / scale) * 100 : 0;
  const color = resolveColor(clamped, thresholds);
  const hasLabel = label !== undefined && label !== null;

  return (
    <div
      ref={ref}
      role="meter"
      data-slot="meter"
      data-color={color}
      aria-valuenow={clamped}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-labelledby={hasLabel ? labelId : undefined}
      x-class={[rootClass, className, classNames?.root]}
      {...rest}
    >
      {(hasLabel || showValue) && (
        <div
          data-slot="header"
          x-class={[headerClass, classNames?.header]}
        >
          {hasLabel && (
            <span
              id={labelId}
              data-slot="label"
              x-class={[labelClass, classNames?.label]}
            >
              {label}
            </span>
          )}
          {showValue && (
            <span
              data-slot="value"
              x-class={[valueClass, classNames?.value]}
            >
              {clamped}
            </span>
          )}
        </div>
      )}
      <div
        data-slot="track"
        data-color={color}
        x-class={[trackClass, trackSizes[size], classNames?.track]}
      >
        <div
          data-slot="bar"
          data-color={color}
          x-class={[meterFill, barClass, classNames?.bar]}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

export type { MeterClassNames, MeterOwnProps, MeterProps, MeterThreshold, MeterTone };
