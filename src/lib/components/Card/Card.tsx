import type { ComponentPropsWithRef, ElementType, ReactNode } from 'react';

import { css } from '@linaria/core';

type CardOwnProps = {
  variant?: 'elevated' | 'outlined' | 'filled';
  children: ReactNode;
};

type CardProps<T extends ElementType = 'div'> = CardOwnProps & {
  as?: T;
} & Omit<ComponentPropsWithRef<T>, keyof CardOwnProps | 'as'>;

const base = css`
  border-radius: var(--haze-radius-lg);
  padding: var(--haze-space-5);
  font-family: var(--haze-font-sans);
  color: var(--haze-color-text);
`;

const anchorShape = css`
  display: block;
  text-decoration: none;
`;

// eslint-disable-next-line react-refresh/only-export-components -- Card 目录按目录原子收录在 RSC-safe 名单（scripts/rsc-safe.mjs）里，拆 sibling styles 文件会让 Card/index.ts 的传递闭包跨客户端边界（dist-esm-contract 拦截）；皮肤常量与组件同文件导出是 TagGroup / Schedule 同款 suppression。
export const variants = {
  elevated: css`
    background: var(--haze-color-bg);
    box-shadow: var(--haze-shadow-md);
  `,
  outlined: css`
    background: var(--haze-color-bg);
    border: 1px solid var(--haze-color-border);
  `,
  filled: css`
    background: var(--haze-color-bg-subtle);
  `,
} as const;

export default function Card<T extends ElementType = 'div'>({
  variant = 'elevated',
  as,
  className,
  children,
  ...rest
}: CardProps<T>) {
  const Tag = (as ?? 'div');
  return (
    <Tag
      data-slot="card"
      x-class={[base, variants[variant], as !== undefined && anchorShape, className]}
      {...rest}
    >
      {children}
    </Tag>
  );
}

export type { CardOwnProps, CardProps };
