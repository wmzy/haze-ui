import { css } from '@linaria/core';


export const dialogPanelMotion = css`
  &[open][data-state='open'] {
    animation: haze-dialog-panel-in var(--haze-duration-normal)
      var(--haze-ease);
  }

  &[open][data-state='closed'] {
    animation: haze-dialog-panel-out var(--haze-duration-fast)
      var(--haze-ease);
  }

  @keyframes haze-dialog-panel-in {
    from {
      opacity: 0;
      transform: scale(0.97);
    }
  }

  @keyframes haze-dialog-panel-out {
    to {
      opacity: 0;
      transform: scale(0.97);
    }
  }
`;

export const dialogPanelDeltas = css`
  padding: var(--haze-dialog-padding, var(--haze-space-6));
  max-width: var(--haze-dialog-width, 480px);
  width: 100%;
`;

export const dialogBackdrop = css`
  &::backdrop {
    background: var(--haze-color-scrim);
  }

  &[open][data-state='open']::backdrop {
    animation: haze-dialog-backdrop-in var(--haze-duration-normal)
      var(--haze-ease);
  }

  &[open][data-state='closed']::backdrop {
    animation: haze-dialog-backdrop-out var(--haze-duration-fast)
      var(--haze-ease);
  }

  @keyframes haze-dialog-backdrop-in {
    from {
      opacity: 0;
    }
  }

  @keyframes haze-dialog-backdrop-out {
    to {
      opacity: 0;
    }
  }
`;

export const presenceOverlayFade = css`
  &[data-state='open'] {
    animation: haze-overlay-fade-in var(--haze-duration-normal)
      var(--haze-ease);
  }

  &[data-state='closed'] {
    animation: haze-overlay-fade-out var(--haze-duration-fast)
      var(--haze-ease);
  }

  @keyframes haze-overlay-fade-in {
    from {
      opacity: 0;
    }
  }

  @keyframes haze-overlay-fade-out {
    to {
      opacity: 0;
    }
  }
`;
