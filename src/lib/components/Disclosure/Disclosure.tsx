import type { ComponentPropsWithoutRef, MouseEvent as ReactMouseEvent, ReactNode } from 'react';
import type { ControlOrValue } from 'react-use-control';

import { css } from '@linaria/core';
import { useEffect, useRef } from 'react';
import { useControl } from 'react-use-control';

import { disclosureContent, disclosureSummary } from '../../utils/disclosure-skin';

type DisclosureProps = {
  open?: ControlOrValue<boolean>;
  summary: ReactNode;
  className?: string;
  children: ReactNode;
} & Omit<ComponentPropsWithoutRef<'details'>, 'open'>;

const details = css`
  border: 1px solid var(--haze-color-border);
  border-radius: var(--haze-radius-md);
  overflow: hidden;
`;

const contentInset = css`
  padding: var(--haze-space-3) var(--haze-space-4);
  border-top: 1px solid var(--haze-color-border);
`;

export default function Disclosure({
  open: openControl,
  summary,
  className,
  children,
  ...rest
}: DisclosureProps) {
  const [open, setOpen] = useControl(openControl, false);
  const ref = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    if (ref.current) ref.current.open = open;
  }, [open]);

  const handleActivate = (event: ReactMouseEvent<HTMLElement>) => {
    event.preventDefault();
    setOpen((prev) => !prev);
  };

  return (
    <details ref={ref} data-slot='disclosure' x-class={[details, className]} {...rest}>
      <summary data-slot='trigger' x-class={[disclosureSummary]} onClick={handleActivate}>
        {summary}
      </summary>
      <div data-slot='content' x-class={[disclosureContent, contentInset]}>{children}</div>
    </details>
  );
}

export type { DisclosureProps };
