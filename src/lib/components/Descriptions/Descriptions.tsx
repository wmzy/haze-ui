import type { CSSProperties, ComponentPropsWithoutRef, ReactNode } from 'react';

import { css } from '@linaria/core';

type DescriptionsItem = {
  key: string;
  label: ReactNode;
  children: ReactNode;
  span?: number;
};

type DescriptionsProps = {
  items: DescriptionsItem[];
  columns?: number;
  bordered?: boolean;
  size?: 'sm' | 'md';
  title?: ReactNode;
} & Omit<ComponentPropsWithoutRef<'div'>, 'children' | 'title'>;


const root = css`
  font-family: var(--haze-font-sans);
  font-size: var(--haze-text-sm);
  color: var(--haze-color-text);
`;

const titleStyle = css`
  margin: 0 0 var(--haze-space-3);
  font-size: var(--haze-text-base);
  font-weight: var(--haze-weight-semibold);
  text-wrap: balance;
`;

const listDefault = css`
  display: grid;
  grid-template-columns: repeat(var(--haze-descriptions-columns, 3), auto minmax(0, 1fr));
  column-gap: var(--haze-space-3);
  row-gap: var(--haze-space-1);
  margin: 0;
`;

const listBordered = css`
  display: grid;
  grid-template-columns: repeat(var(--haze-descriptions-columns, 3), auto minmax(0, 1fr));
  column-gap: 1px;
  row-gap: 1px;
  margin: 0;
  background: var(--haze-color-border);
  border: 1px solid var(--haze-color-border);
  border-radius: var(--haze-radius-md);
  overflow: hidden;

  @media (prefers-contrast: more) {
    border-color: var(--haze-color-text-secondary);
  }
`;

const group = css`
  display: grid;
  grid-template-columns: subgrid;
  grid-column: span var(--haze-descriptions-group-span, 2);
`;

const labelCell = css`
  color: var(--haze-color-text-secondary);
  font-weight: var(--haze-weight-medium);
`;

const valueCell = css`
  margin: 0;
  min-width: 0;
  overflow-wrap: anywhere;
`;

const labelCellBordered = css`
  background: var(--haze-color-bg-subtle);
`;

const valueCellBordered = css`
  background: var(--haze-color-bg);
`;

const sizeSm = css`
  padding: var(--haze-space-1) var(--haze-space-2);
`;

const sizeMd = css`
  padding: var(--haze-space-2) var(--haze-space-3);
`;

export default function Descriptions({
  items,
  columns = 3,
  bordered = false,
  size = 'md',
  title,
  className,
  style,
  ...rest
}: DescriptionsProps) {
  const columnCount = Math.max(1, Math.floor(columns));
  const sizeClass = size === 'sm' ? sizeSm : sizeMd;

  return (
    <div data-slot="descriptions" x-class={[root, className]} style={style} {...rest}>
      {title && <div data-slot="title" x-class={[titleStyle]}>{title}</div>}
      <dl
        data-slot="list"
        x-class={[bordered ? listBordered : listDefault]}
        style={{ '--haze-descriptions-columns': columnCount } as CSSProperties}
      >
        {items.map(({ key, label, children, span = 1 }) => {
          const spanned = Math.min(Math.max(span, 1), columnCount);
          return (
            <div
              data-slot="group"
              x-class={[group]}
              key={key}
              style={
                {
                  '--haze-descriptions-group-span': spanned * 2,
                } as CSSProperties
              }
            >
              <dt data-slot="label" x-class={[labelCell, sizeClass, bordered && labelCellBordered]}>
                {label}
              </dt>
              <dd
                data-slot="content"
                x-class={[valueCell, sizeClass, bordered && valueCellBordered]}
                style={{ gridColumn: `span ${spanned * 2 - 1}` }}
              >
                {children}
              </dd>
            </div>
          );
        })}
      </dl>
    </div>
  );
}

export type { DescriptionsProps, DescriptionsItem };
