import {css} from '@linaria/core';


export const item = css`
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: var(--haze-space-1);
  container-type: inline-size;
  container-name: form-item;
`;

export const itemHorizontal = css`
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: var(--haze-space-2);
`;

export const itemInline = css`
  display: inline-flex;
  flex-direction: row;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--haze-space-2);
  margin-inline-end: var(--haze-space-4);
`;

export const controlColumn = css`
  display: flex;
  flex-direction: column;
  align-items: stretch;
  flex: 1;
  min-width: 0;
  gap: var(--haze-space-1);

  @container form-item (max-width: 24rem) {
    flex-basis: 100%;
  }
`;

export const labelText = css`
  font-size: var(--haze-text-sm);
  color: var(--haze-color-text);
  text-wrap: pretty;
`;

export const labelColumn = css`
  flex-shrink: 0;
  padding-block-start: var(--haze-space-2);

  @container form-item (max-width: 24rem) {
    flex-basis: 100%;
    padding-block-start: 0;
  }
`;

export const errorText = css`
  font-size: var(--haze-text-sm);
  color: var(--haze-color-danger);
`;
