import type { ComponentPropsWithoutRef, ReactNode } from 'react';

import { useEffect, useRef, useState } from 'react';

import { tabularNums } from '../../utils/tabular-nums';
import { pad2 } from '../../utils/time-math';
import { useLatest } from '../../hooks/useLatest';

type CountdownParts = {
  totalSeconds: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  finished: boolean;
};

type CountdownProps = {
  value: number | Date;
  onFinish?: () => void;
  format?: (parts: CountdownParts) => string;
  render?: (parts: CountdownParts) => ReactNode;
  className?: string;
} & Omit<ComponentPropsWithoutRef<'span'>, 'children'>;

function defaultFormat({ days, hours, minutes, seconds }: CountdownParts): string {
  const clock = `${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}`;
  return days > 0 ? `${days}d ${clock}` : clock;
}

const plural = (n: number, unit: string) => `${n} ${unit}${n === 1 ? '' : 's'}`;

function describeParts({ days, hours, minutes, seconds }: CountdownParts): string {
  const units: string[] = [];
  if (days > 0) units.push(plural(days, 'day'));
  if (days > 0 || hours > 0) units.push(plural(hours, 'hour'));
  units.push(plural(minutes, 'minute'), plural(seconds, 'second'));
  return `${units.join(', ')} remaining`;
}

export default function Countdown({
  value,
  onFinish,
  format,
  render,
  className,
  ...rest
}: CountdownProps) {
  const deadline = typeof value === 'number' ? value : value.getTime();
  const [now, setNow] = useState(() => Date.now());
  const finishedRef = useRef(false);
  const onFinishRef = useLatest(onFinish);

  useEffect(() => {
    const remaining = deadline - now;
    if (remaining <= 0) {
      if (!finishedRef.current) {
        finishedRef.current = true;
        setNow(deadline);
        onFinishRef.current?.();
      }
      return;
    }
    finishedRef.current = false;
    const ms = remaining % 1000;
    const timer = setTimeout(() => setNow(Date.now()), ms === 0 ? 1000 : ms);
    return () => clearTimeout(timer);
  }, [deadline, now, onFinishRef]);

  const remaining = Math.max(0, deadline - now);
  const totalSeconds = Math.ceil(remaining / 1000);
  const parts: CountdownParts = {
    totalSeconds,
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
    finished: remaining === 0,
  };
  const label = format ? format(parts) : describeParts(parts);

  return (
    <span
      data-slot='countdown'
      aria-label={label}
      x-class={[tabularNums, className]}
      {...rest}
    >
      {render ? render(parts) : format ? format(parts) : defaultFormat(parts)}
    </span>
  );
}

export type { CountdownProps, CountdownParts };
