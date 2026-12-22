import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import type { ControlOrValue } from 'react-use-control';

import { css } from '@linaria/core';
import { useControl } from 'react-use-control';
import { useId } from 'react';

import { textToggle } from '../../utils/quiet-button-skin';
import { useStrings } from '../LocaleProvider';

type SpoilerProps = {
  expanded?: ControlOrValue<boolean>;
  maxHeight?: number;
  showLabel?: string;
  hideLabel?: string;
  children: ReactNode;
  className?: string;
} & Omit<ComponentPropsWithoutRef<'div'>, 'children'>;

const root = css`
  display: block;
`;

const clip = css`
  overflow: hidden;
  position: relative;

  &::after {
    content: '';
    position: absolute;
    inset-inline: 0;
    bottom: 0;
    height: var(--haze-space-8);
    background: linear-gradient(transparent, var(--haze-spoiler-fade-bg, var(--haze-color-bg)));
    pointer-events: none;

    @media (forced-colors: active) {
      background: none;
      border-top: 1px dotted GrayText;
    }
  }
`;

const toggle = css`
  appearance: none;
  padding: var(--haze-space-1) 0;

  &:hover:not(:disabled) {
    text-decoration: underline;
  }
`;

export default function Spoiler({
  expanded: expandedControl,
  maxHeight = 100,
  showLabel,
  hideLabel,
  className,
  children,
  ...rest
}: SpoilerProps) {
  const strings = useStrings('spoiler');
  const [expanded, setExpanded] = useControl(expandedControl, false);
  const contentId = useId();
  const toggleText = expanded
    ? (hideLabel ?? strings.showLess)
    : (showLabel ?? strings.showMore);

  return (
    <div data-slot='spoiler' x-class={[root, className]} {...rest}>
      <div
        id={contentId}
        data-slot='content'
        data-expanded={expanded || undefined}
        x-class={[!expanded && clip]}
        style={expanded ? undefined : { maxHeight }}
      >
        {children}
      </div>
      <button
        type='button'
        data-slot='toggle'
        x-class={[textToggle, toggle]}
        aria-expanded={expanded}
        aria-controls={contentId}
        onClick={() => setExpanded((prev) => !prev)}
      >
        {toggleText}
      </button>
    </div>
  );
}

export type { SpoilerProps };
