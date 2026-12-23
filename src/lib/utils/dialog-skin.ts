import { css } from '@linaria/core';


export const dialogPanelMotion = css`
  opacity: 1;
  transform: scale(1);
  transition:
    opacity var(--haze-duration-fast) var(--haze-ease),
    transform var(--haze-duration-fast) var(--haze-ease),
    display var(--haze-duration-fast) var(--haze-ease) allow-discrete,
    overlay var(--haze-duration-fast) var(--haze-ease) allow-discrete;

  &[open][data-state='open'] {
    animation: haze-dialog-panel-in var(--haze-duration-normal)
      var(--haze-ease);
  }

  &[open][data-state='closed'] {
    opacity: 0;
    transform: scale(0.97);
    animation: haze-dialog-panel-out var(--haze-duration-fast)
      var(--haze-ease);
  }

  @starting-style {
    &[open][data-state='open'] {
      opacity: 0;
      transform: scale(0.97);
    }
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
  container-type: inline-size;
  container-name: dialog;

  @container dialog (max-width: 24rem) {
    & [data-slot='title'] {
      font-size: var(--haze-text-base);
      text-wrap: balance;
    }
  }
`;

export const dialogBackdrop = css`
  &::backdrop {
    background: var(--haze-color-scrim);
    opacity: 1;
    transition:
      opacity var(--haze-duration-fast) var(--haze-ease),
      display var(--haze-duration-fast) var(--haze-ease) allow-discrete,
      overlay var(--haze-duration-fast) var(--haze-ease) allow-discrete;
  }

  &[open][data-state='open']::backdrop {
    animation: haze-dialog-backdrop-in var(--haze-duration-normal)
      var(--haze-ease);
  }

  &[open][data-state='closed']::backdrop {
    opacity: 0;
    animation: haze-dialog-backdrop-out var(--haze-duration-fast)
      var(--haze-ease);
  }

  @starting-style {
    &[open][data-state='open']::backdrop {
      opacity: 0;
    }
  }

  @media (prefers-reduced-transparency: reduce) {
    &::backdrop {
      background: var(--haze-color-bg);
    }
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
  opacity: 1;
  transition:
    opacity var(--haze-duration-fast) var(--haze-ease),
    display var(--haze-duration-fast) var(--haze-ease) allow-discrete,
    overlay var(--haze-duration-fast) var(--haze-ease) allow-discrete;

  &[data-state='open'] {
    animation: haze-overlay-fade-in var(--haze-duration-normal)
      var(--haze-ease);
  }

  &[data-state='closed'] {
    opacity: 0;
    animation: haze-overlay-fade-out var(--haze-duration-fast)
      var(--haze-ease);
  }

  @starting-style {
    &[data-state='open'] {
      opacity: 0;
    }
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
