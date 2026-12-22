import { css } from '@linaria/core';


export const gripBase = css`
  flex: 0 0 auto;
  background: var(--haze-color-border);
  background-clip: content-box;
  transition: background var(--haze-duration-fast);

  &:hover,
  &:focus-visible,
  &:has(> :focus-visible) {
    background:
      linear-gradient(
          to right,
          transparent 0,
          var(--haze-color-primary) 50%,
          transparent 100%
        )
        center / 2px 100% no-repeat,
      var(--haze-color-bg-subtle);
  }

  &:focus-visible,
  &:has(> :focus-visible) {
    outline: none;
    box-shadow: inset 0 0 0 2px var(--haze-color-focus-ring);
  }

  @media (forced-colors: active) {
    background: CanvasText;
    background-clip: content-box;

    &:hover,
    &:focus-visible,
    &:has(> :focus-visible) {
      background: Highlight;
      background-clip: content-box;
    }

    &:focus-visible,
    &:has(> :focus-visible) {
      outline: 2px solid Highlight;
      outline-offset: -2px;
    }
  }
`;

export const gripHorizontal = css`
  width: 2px;
  height: 100%;
  padding-inline: calc((var(--haze-space-6) - 2px) / 2);
  cursor: col-resize;

  @media (pointer: coarse) {
    padding-inline: calc((44px - 2px) / 2);
  }
`;

export const gripVertical = css`
  height: 2px;
  width: 100%;
  padding-block: calc((var(--haze-space-6) - 2px) / 2);
  cursor: row-resize;

  &:hover,
  &:focus-visible,
  &:has(> :focus-visible) {
    background:
      linear-gradient(
          to bottom,
          transparent 0,
          var(--haze-color-primary) 50%,
          transparent 100%
        )
        center / 100% 2px no-repeat,
      var(--haze-color-bg-subtle);
  }

  @media (pointer: coarse) {
    padding-block: calc((44px - 2px) / 2);
  }
`;
