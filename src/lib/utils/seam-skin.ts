import { css } from '@linaria/core';

export const attachedRow = css`
  & > *:focus,
  & > *:focus-visible {
    z-index: var(--haze-z-local-1);
  }

  &:not([data-orientation='vertical']) > *:not(:first-child) {
    margin-inline-start: -1px;
    border-inline-start-color: transparent;
    border-start-start-radius: 0;
    border-end-start-radius: 0;
  }

  &:not([data-orientation='vertical']) > *:not(:last-child) {
    border-start-end-radius: 0;
    border-end-end-radius: 0;
  }

  &[data-orientation='vertical'] > *:not(:first-child) {
    margin-block-start: -1px;
    border-block-start-color: transparent;
    border-start-start-radius: 0;
    border-start-end-radius: 0;
  }

  &[data-orientation='vertical'] > *:not(:last-child) {
    border-end-start-radius: 0;
    border-end-end-radius: 0;
  }
`;

const stretchedRow = css`
  display: inline-flex;
  align-items: stretch;
  inline-size: 100%;
`;

export const attachedRowStretched = `${attachedRow} ${stretchedRow}`;
