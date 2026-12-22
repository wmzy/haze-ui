import type { ComponentPropsWithRef, ElementType, ReactNode } from 'react';

import { css } from '@linaria/core';

import { focusRingVisible } from '../../utils/focus-ring';

type BreadcrumbItemOwnProps = {
  href?: string;
  children: ReactNode;
};

type BreadcrumbItemProps<T extends ElementType = 'a'> =
  BreadcrumbItemOwnProps & {
    as?: T;
  } & Omit<ComponentPropsWithRef<T>, keyof BreadcrumbItemOwnProps | 'as'>;

const link = css`
  display: inline-flex;
  align-items: center;
  min-height: var(--haze-space-6);
  color: var(--haze-color-primary);
  text-decoration: none;
  transition: color var(--haze-duration-fast);

  &:hover {
    color: var(--haze-color-primary-hover);
    text-decoration: underline;
  }

  &:focus-visible {
    border-radius: var(--haze-radius-sm);
  }
`;

const current = css`
  color: var(--haze-color-text);
  font-weight: var(--haze-weight-medium);
`;

export default function BreadcrumbItem<T extends ElementType = 'a'>({
  href,
  as,
  className,
  children,
  ...rest
}: BreadcrumbItemProps<T>) {
  const Tag = (as ?? (href !== undefined ? 'a' : 'span'));
  const isLink = as !== undefined || href !== undefined;
  return (
    <Tag
      {...(href !== undefined ? { href } : {})}
      data-slot='breadcrumb-item'
      x-class={[isLink ? link : current, isLink && focusRingVisible, className]}
      {...rest}
    >
      {children}
    </Tag>
  );
}

export type { BreadcrumbItemOwnProps, BreadcrumbItemProps };
