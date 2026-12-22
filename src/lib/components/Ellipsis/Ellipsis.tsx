import type { ComponentPropsWithoutRef } from 'react';
import type { ControlOrValue } from 'react-use-control';

import { useEffect, useRef, useState } from 'react';
import { css } from '@linaria/core';
import { useControl } from 'react-use-control';

import { lineClampStyle } from '../../utils/line-clamp';
import { textToggle } from '../../utils/quiet-button-skin';
import { useStrings } from '../LocaleProvider';
import { Tooltip } from '../Tooltip';

type EllipsisProps = {
  children: string;
  lines?: number;
  tooltip?: boolean;
  expandable?: boolean;
  expanded?: ControlOrValue<boolean>;
  onExpandChange?: (expanded: boolean) => void;
  className?: string;
} & Omit<ComponentPropsWithoutRef<'span'>, 'children'>;

const root = css`
  display: block;
  font-family: var(--haze-font-sans);
  font-size: var(--haze-text-sm);
  line-height: var(--haze-leading-normal);
  color: var(--haze-color-text);
`;

const clampBase = css`
  display: block;
  overflow: hidden;
`;

const expandBtn = css`
  display: inline-flex;
  align-items: center;
  padding: 0;
`;

export default function Ellipsis({
  children,
  lines = 1,
  tooltip = false,
  expandable = false,
  expanded: expandedControl,
  onExpandChange,
  className,
  ...rest
}: EllipsisProps) {
  const strings = useStrings('ellipsis');
  const [isTruncated, setIsTruncated] = useState(false);
  const [expanded, setExpanded] = useControl(expandedControl, false);
  const textRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (expanded) return;
    const el = textRef.current;
    if (!el) return;
    setIsTruncated(el.scrollHeight > el.clientHeight);
  }, [children, lines, expanded]);

  const toggle = () => {
    const next = !expanded;
    setExpanded(next);
    onExpandChange?.(next);
  };

  const clamped = isTruncated && !expanded;

  const text = (
    <span
      data-slot="content"
      ref={textRef}
      style={clamped ? lineClampStyle(lines) : undefined}
      x-class={[clampBase]}
    >
      {children}
    </span>
  );

  return (
    <span data-slot="ellipsis" x-class={[root, className]} {...rest}>
      {tooltip && clamped ? <Tooltip content={children}>{text}</Tooltip> : text}
      {expandable && isTruncated && (
        <button
          type='button'
          data-slot="expand-button"
          aria-expanded={expanded}
          onClick={toggle}
          x-class={[textToggle, expandBtn]}
        >
          {expanded ? strings.collapse : strings.expand}
        </button>
      )}
    </span>
  );
}

export type { EllipsisProps };
