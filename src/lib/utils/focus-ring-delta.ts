
export const focusRingForcedColors = `  /* Forced-colors: the box-shadow ring is dropped by the UA — a
     Highlight outline replaces it. */
  @media (forced-colors: active) {
    outline: 2px solid Highlight;
  }
`;

export const focusRingDeclarations = `
  outline: none;
  box-shadow: 0 0 0 3px var(--haze-color-focus-ring);

${focusRingForcedColors}`;
