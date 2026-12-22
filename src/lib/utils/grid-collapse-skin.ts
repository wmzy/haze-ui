
export const gridCollapse = (ease: string): string => `
  display: grid;
  grid-template-rows: 1fr;
  transition:
    grid-template-rows var(--haze-duration-normal) ${ease},
    visibility 0s linear 0s;

  &[data-state='closed'] {
    grid-template-rows: 0fr;
    visibility: hidden;
    transition:
      grid-template-rows var(--haze-duration-normal) ${ease},
      visibility 0s linear var(--haze-duration-normal);
  }
`;

export const gridCollapseChild = `
  overflow: hidden;
  min-height: 0;
`;
