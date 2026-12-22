import type { ComponentPropsWithoutRef, ReactNode } from 'react';

import { css } from '@linaria/core';

type FieldsetProps = {
  legend?: ReactNode;
  disabled?: boolean;
} & Omit<ComponentPropsWithoutRef<'fieldset'>, 'disabled'>;

const fieldset = css`
  margin: 0;
  padding: var(--haze-space-3) var(--haze-space-4) var(--haze-space-4);
  border: 1px solid var(--haze-color-border);
  border-radius: var(--haze-radius-md);
  min-inline-size: 0;

  &:disabled {
    opacity: 0.6;
  }

  @media (forced-colors: active) {
    border-color: CanvasText;
  }
`;

const legend = css`
  padding-inline: var(--haze-space-1);
  font-family: var(--haze-font-sans);
  font-size: var(--haze-text-sm);
  font-weight: var(--haze-weight-medium);
  color: var(--haze-color-text);
`;

const body = css`
  display: flex;
  flex-direction: column;
  gap: var(--haze-space-3);
`;

export default function Fieldset({
  legend: legendContent,
  disabled,
  className,
  children,
  ...rest
}: FieldsetProps) {
  return (
    <fieldset data-slot='fieldset' disabled={disabled} x-class={[fieldset, className]} {...rest}>
      {legendContent !== undefined && legendContent !== null && (
        <legend data-slot='legend' x-class={[legend]}>{legendContent}</legend>
      )}
      <div data-slot='content' x-class={[body]}>
        {children}
      </div>
    </fieldset>
  );
}

export type { FieldsetProps };
