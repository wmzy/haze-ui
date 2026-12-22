import type { ComponentPropsWithoutRef } from 'react';

import { srOnly } from '../../utils/sr-only';

type VisuallyHiddenProps = ComponentPropsWithoutRef<'span'>;

export default function VisuallyHidden({ className, ...rest }: VisuallyHiddenProps) {
  return <span data-slot='visually-hidden' x-class={[srOnly, className]} {...rest} />;
}

export type { VisuallyHiddenProps };
