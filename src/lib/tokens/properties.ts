import { css } from '@linaria/core';

/**
 * Typed custom-property registrations for the non-color token layer.
 *
 * Colors stay unregistered on purpose: semantic color tokens use relative
 * color formulas and the theme contract relies on `var()` resolving at the
 * element carrying the theme class. Typed color properties would change that
 * computed-value timing and break per-subtree theme derivation.
 *
 * Registering durations, radii and spacing gives the browser a syntax to
 * validate, enables token animation/interpolation and lets DevTools show the
 * resolved type instead of `<custom-property>`.
 */
export const typedProperties = css`
  @property --haze-duration-fast {
    syntax: '<time>';
    inherits: true;
    initial-value: 120ms;
  }

  @property --haze-duration-normal {
    syntax: '<time>';
    inherits: true;
    initial-value: 200ms;
  }

  @property --haze-duration-slow {
    syntax: '<time>';
    inherits: true;
    initial-value: 300ms;
  }

  @property --haze-radius-sm {
    syntax: '<length>';
    inherits: true;
    initial-value: 4px;
  }

  @property --haze-radius-md {
    syntax: '<length>';
    inherits: true;
    initial-value: 6px;
  }

  @property --haze-radius-lg {
    syntax: '<length>';
    inherits: true;
    initial-value: 8px;
  }

  @property --haze-radius-xl {
    syntax: '<length>';
    inherits: true;
    initial-value: 12px;
  }

  @property --haze-radius-2xl {
    syntax: '<length>';
    inherits: true;
    initial-value: 16px;
  }

  @property --haze-radius-full {
    syntax: '<length>';
    inherits: true;
    initial-value: 9999px;
  }
`;
