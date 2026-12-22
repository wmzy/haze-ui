import type { ComponentPropsWithoutRef } from 'react';

import { useEffect, useRef, useState } from 'react';

import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { cachedFormatter } from '../../utils/intl-cache';
import { tabularNums } from '../../utils/tabular-nums';

type CountUpProps = {
  to: number;
  from?: number;
  duration?: number;
  decimals?: number;
  format?: (value: number) => string;
  autostart?: boolean;
  className?: string;
} & Omit<ComponentPropsWithoutRef<'span'>, 'children'>;

const getGroupFormatter = cachedFormatter(
  (decimals: number) =>
    new Intl.NumberFormat(undefined, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })
);

function defaultFormat(value: number, decimals: number): string {
  return getGroupFormatter(decimals).format(value);
}

export default function CountUp({
  to,
  from = 0,
  duration = 1200,
  decimals = 0,
  format,
  autostart = true,
  className,
  ...rest
}: CountUpProps) {
  const reducedMotion = usePrefersReducedMotion();
  const [displayed, setDisplayed] = useState(from);
  const shownRef = useRef(from);
  const rafRef = useRef(0);
  const firstRunRef = useRef(true);

  useEffect(() => {
    const isFirst = firstRunRef.current;
    firstRunRef.current = false;

    if (isFirst && !autostart) return;

    const start = shownRef.current;

    if (reducedMotion || duration <= 0 || start === to) {
      shownRef.current = to;
      setDisplayed(to);
      return;
    }

    const startedAt = performance.now();
    const step = (now: number) => {
      const t = Math.min(Math.max((now - startedAt) / duration, 0), 1);
      const eased = 1 - (1 - t) ** 3;
      const value = start + (to - start) * eased;
      shownRef.current = value;
      setDisplayed(value);
      if (t < 1) rafRef.current = window.requestAnimationFrame(step);
    };
    rafRef.current = window.requestAnimationFrame(step);

    return () => window.cancelAnimationFrame(rafRef.current);
  }, [to, from, duration, reducedMotion, autostart]);

  return (
    <span data-slot="count-up" x-class={[tabularNums, className]} {...rest}>
      {format ? format(displayed) : defaultFormat(displayed, decimals)}
    </span>
  );
}

export type { CountUpProps };
