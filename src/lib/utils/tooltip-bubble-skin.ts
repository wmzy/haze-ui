
export const tooltipBubbleDeclarations = `
  padding: var(--haze-space-1) var(--haze-space-2);
  border-radius: var(--haze-radius-md);
  background: var(--haze-color-text);
  color: var(--haze-color-text-inverse);
  font-family: var(--haze-font-sans);
  font-size: var(--haze-text-xs);
  line-height: var(--haze-leading-normal);
  white-space: nowrap;
  pointer-events: none;
`;

export const tooltipBubbleForcedColors = `
  @media (forced-colors: active) {
    background: Canvas;
    color: CanvasText;
    border: 1px solid CanvasText;
  }
`;
