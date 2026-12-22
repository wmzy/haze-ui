import {css} from '@linaria/core';


export const heatmapBase = css`
  display: grid;
  grid-template-rows: auto repeat(7, var(--haze-space-4));
  column-gap: var(--haze-space-1);
  row-gap: var(--haze-space-1);
  width: max-content;
  font-family: var(--haze-font-sans);
  font-size: var(--haze-text-xs);
  color: var(--haze-color-text-muted);
`;

export const heatmapMonth = css`
  align-self: end;
  padding-bottom: var(--haze-space-1);
  min-width: 0;
`;

export const heatmapWeekday = css`
  align-self: center;
  padding-right: var(--haze-space-2);
  text-align: right;
  white-space: nowrap;
`;

export const heatmapCell = css`
  width: var(--haze-space-4);
  height: var(--haze-space-4);
  border-radius: var(--haze-radius-sm);
  background: color-mix(
    in oklab,
    var(--haze-color-primary) var(--haze-heatmap-mix, 0%),
    var(--haze-color-bg-subtle)
  );

  @media (forced-colors: active) {
    outline: 1px solid CanvasText;
    outline-offset: -1px;
  }
`;

export const heatmapCellEmpty = css`
  background: var(--haze-color-bg-muted);

  @media (forced-colors: active) {
    outline-color: GrayText;
  }
`;
