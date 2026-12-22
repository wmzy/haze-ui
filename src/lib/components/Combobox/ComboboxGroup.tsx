import type { ReactNode } from 'react';

import { css } from '@linaria/core';
import { useId } from 'react';

type ComboboxGroupProps = {
  label: ReactNode;
  className?: string;
  children: ReactNode;
};

const groupHeading = css`
  position: sticky;
  top: 0;
  z-index: var(--haze-z-local-1);
  box-sizing: border-box;
  background: var(--haze-color-bg);
  border-bottom: 1px solid var(--haze-color-border);
  padding: var(--haze-space-1) var(--haze-space-3);
  font-family: var(--haze-font-sans);
  font-size: var(--haze-text-xs);
  color: var(--haze-color-text-muted);
`;

export default function ComboboxGroup({
  label,
  className,
  children,
}: ComboboxGroupProps) {
  const headingId = useId();
  return (
    <div data-slot='group' role="group" aria-labelledby={headingId} x-class={[className]}>
      <div id={headingId} data-slot='group-label' x-class={[groupHeading]}>
        {label}
      </div>
      {children}
    </div>
  );
}

export type { ComboboxGroupProps };
