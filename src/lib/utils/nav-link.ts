import type { AriaAttributes, MouseEvent } from 'react';


type NavAriaCurrent = AriaAttributes['aria-current'];

export function resolveNavCurrent(
  active: boolean | undefined,
  ariaCurrent: NavAriaCurrent,
): boolean {
  return active ?? ariaCurrent === 'page';
}

export function resolveNavAriaCurrent(
  isActive: boolean,
  ariaCurrent: NavAriaCurrent,
): NavAriaCurrent {
  return isActive ? 'page' : ariaCurrent;
}

export function handlePlaceholderHrefNavigate<T extends HTMLElement = HTMLElement>(
  href: string,
  onClick: ((event: MouseEvent<T>) => void) | undefined,
): (event: MouseEvent<T>) => void {
  return (event) => {
    if (href === '#') {
      event.preventDefault();
    }
    onClick?.(event);
  };
}
