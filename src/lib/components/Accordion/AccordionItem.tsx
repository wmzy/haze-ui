import type { ComponentPropsWithoutRef, MouseEvent as ReactMouseEvent, ReactNode } from 'react';

import { css } from '@linaria/core';

import { disclosureContent, disclosureSummary } from '../../utils/disclosure-skin';

import { useAccordionContext } from './AccordionContext';

type AccordionItemProps = {
  title: ReactNode;
  itemKey?: string;
  disabled?: boolean;
  index?: number;
  className?: string;
  children: ReactNode;
} & Omit<ComponentPropsWithoutRef<'details'>, 'open' | 'name' | 'onToggle' | 'title'>;

const item = css`
  border-bottom: 1px solid var(--haze-color-border);

  &:first-of-type {
    border-top: 1px solid var(--haze-color-border);
  }

  @supports selector(::details-content) and (interpolate-size: allow-keywords) {
    &::details-content {
      height: 0;
      overflow: clip;
      interpolate-size: allow-keywords;
      transition:
        height var(--haze-duration-normal) var(--haze-ease-in-out),
        content-visibility var(--haze-duration-normal) allow-discrete;
    }

    &[open]::details-content {
      height: auto;
    }
  }
`;

const summaryStates = css`
  &:active,
  &:hover:active {
    background: var(--haze-color-bg-muted);
  }

  &[aria-disabled='true'] {
    opacity: 0.5;
    cursor: not-allowed;
  }

  summary&[aria-disabled='true']:hover,
  summary&[aria-disabled='true']:active {
    background: none;
  }
`;

const contentPad = css`
  padding: 0 var(--haze-space-4) var(--haze-space-4);
`;

export default function AccordionItem({
  title,
  itemKey,
  disabled = false,
  index,
  className,
  children,
  ...rest
}: AccordionItemProps) {
  const ctx = useAccordionContext();
  const key = itemKey ?? (index !== undefined ? String(index) : undefined);
  const stateful = ctx !== undefined && key !== undefined;
  const isOpen = stateful ? ctx.openKeys.includes(key) : false;

  const handleActivate = (event: ReactMouseEvent<HTMLElement>) => {
    if (!stateful) {
      if (disabled) event.preventDefault();
      return;
    }
    event.preventDefault();
    if (disabled) return;
    ctx.toggleItem(key);
  };

  return (
    <details
      data-slot='item'
      x-class={[item, className, ctx?.classNames?.item]}
      open={stateful ? isOpen : undefined}
      {...rest}
    >
      <summary
        data-slot='summary'
        aria-disabled={disabled || undefined}
        x-class={[disclosureSummary, summaryStates, ctx?.classNames?.summary]}
        onClick={handleActivate}
      >
        {title}
      </summary>
      <div
        data-slot='content'
        x-class={[disclosureContent, contentPad, ctx?.classNames?.content]}
      >
        {children}
      </div>
    </details>
  );
}

export type { AccordionItemProps };
