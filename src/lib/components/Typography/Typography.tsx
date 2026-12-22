import type { ReactNode, JSX } from 'react';

import { css } from '@linaria/core';

import { lineClampStyle } from '../../utils/line-clamp';
import { truncate } from '../../utils/truncate';

type TitleProps = {
  level?: 1 | 2 | 3 | 4 | 5;
  className?: string;
  children: ReactNode;
};

const titleBase = css`
  font-family: var(--haze-font-sans);
  font-weight: var(--haze-weight-bold);
  color: var(--haze-color-text);
  margin: 0;
`;

const titleLevels = {
  1: css`font-size: var(--haze-text-3xl); line-height: var(--haze-leading-tight);`,
  2: css`font-size: var(--haze-text-2xl); line-height: var(--haze-leading-tight);`,
  3: css`font-size: var(--haze-text-xl); line-height: var(--haze-leading-tight);`,
  4: css`font-size: var(--haze-text-lg); line-height: var(--haze-leading-normal);`,
  5: css`font-size: var(--haze-text-base); line-height: var(--haze-leading-normal);`,
} as const;

export function Title({ level = 1, className, children }: TitleProps) {
  const Tag = `h${level}` as keyof JSX.IntrinsicElements;
  return (
    <Tag data-slot="title" x-class={[titleBase, titleLevels[level], className]}>
      {children}
    </Tag>
  );
}

type TextProps = {
  type?: 'default' | 'secondary' | 'muted';
  strong?: boolean;
  code?: boolean;
  mark?: boolean;
  ellipsis?: TextEllipsis;
  className?: string;
  children: ReactNode;
};

const textBase = css`
  font-family: var(--haze-font-sans);
  font-size: var(--haze-text-sm);
  line-height: var(--haze-leading-normal);
`;

const textTypes = {
  default: css`color: var(--haze-color-text);`,
  secondary: css`color: var(--haze-color-text-secondary);`,
  muted: css`color: var(--haze-color-text-muted);`,
} as const;

const textStrong = css`
  font-weight: var(--haze-weight-bold);
`;

const textCode = css`
  font-family: var(--haze-font-mono);
  font-size: var(--haze-text-xs);
  padding: var(--haze-space-0) var(--haze-space-1);
  background: var(--haze-color-bg-muted);
  border-radius: var(--haze-radius-sm);
`;

const textMark = css`
  background: var(--haze-color-warning-subtle);
  color: var(--haze-color-warning);
  padding: 0 var(--haze-space-1);

  @media (forced-colors: active) {
    background: Mark;
    color: MarkText;
  }
`;


type TextEllipsis = boolean | { lines?: number };

function ellipsisLines(ellipsis: TextEllipsis | undefined): number {
  const lines = typeof ellipsis === 'object' ? ellipsis.lines : undefined;
  return Math.max(1, lines ?? 1);
}

function ellipsisTitle(
  ellipsis: TextEllipsis | undefined,
  children: ReactNode
): string | undefined {
  return ellipsis && typeof children === 'string' ? children : undefined;
}

export function Text({
  type = 'default',
  strong,
  code,
  mark,
  ellipsis,
  className,
  children,
}: TextProps) {
  const Tag: keyof JSX.IntrinsicElements = strong
    ? 'strong'
    : code
      ? 'code'
      : 'span';

  const clamped = Boolean(ellipsis);
  const lines = ellipsisLines(ellipsis);

  return (
    <Tag
      data-slot="text"
      x-class={[
        textBase,
        textTypes[type],
        strong && !code && textStrong,
        code && textCode,
        mark && textMark,
        clamped && lines === 1 && truncate,
        className,
      ]}
      style={clamped && lines > 1 ? lineClampStyle(lines) : undefined}
      title={ellipsisTitle(ellipsis, children)}
    >
      {children}
    </Tag>
  );
}

type ParagraphProps = {
  ellipsis?: TextEllipsis;
  className?: string;
  children: ReactNode;
};

const paragraphBase = css`
  font-family: var(--haze-font-sans);
  font-size: var(--haze-text-sm);
  line-height: var(--haze-leading-relaxed);
  color: var(--haze-color-text);
  margin: 0 0 var(--haze-space-4);
`;

export function Paragraph({ ellipsis, className, children }: ParagraphProps) {
  const clamped = Boolean(ellipsis);
  const lines = ellipsisLines(ellipsis);

  return (
    <p
      data-slot="paragraph"
      x-class={[
        paragraphBase,
        clamped && lines === 1 && truncate,
        className,
      ]}
      style={clamped && lines > 1 ? lineClampStyle(lines) : undefined}
      title={ellipsisTitle(ellipsis, children)}
    >
      {children}
    </p>
  );
}

export type { TitleProps, TextProps, ParagraphProps, TextEllipsis };
