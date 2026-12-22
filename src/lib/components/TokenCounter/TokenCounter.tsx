import { css } from '@linaria/core';

import { cachedNumberFormat } from '../../utils/intl-cache';
import { meterFill, meterTrack } from '../../utils/meter-skin';
import { statusSolidColors } from '../../utils/status-solid-skin';
import { useStrings } from '../LocaleProvider';

type TokenCounterProps = {
  used: number;
  max: number;
  label?: string;
  className?: string;
};

const wrapper = css`
  font-family: var(--haze-font-sans);
  font-size: var(--haze-text-xs);
  color: var(--haze-color-text-muted);
`;

const trackTone = css`
  background: var(--haze-color-bg-muted);
  margin-top: var(--haze-space-1);
`;

const info = css`
  display: flex;
  justify-content: space-between;
  align-items: baseline;
`;

const count = css`
  font-variant-numeric: tabular-nums;
`;

export default function TokenCounter({ used, max, label, className }: TokenCounterProps) {
  const pct = max > 0 ? Math.min(100, (used / max) * 100) : 0;
  const fillClass = pct > 90 ? statusSolidColors.danger : pct > 70 ? statusSolidColors.warning : statusSolidColors.primary;
  const strings = useStrings('tokenCounter');
  const formatter = cachedNumberFormat();

  return (
    <div data-slot='token-counter' x-class={[wrapper, className]}>
      <div x-class={[info]}>
        <span data-slot='label'>{label || strings.label}</span>
        <span data-slot='value' x-class={[count]}>{formatter.format(used)} / {formatter.format(max)}</span>
      </div>
      <div data-slot='track' x-class={[meterTrack, trackTone]}>
        <div data-slot='fill' x-class={[meterFill, fillClass]} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export type { TokenCounterProps };
