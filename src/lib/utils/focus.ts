
export const TABBABLE_SELECTOR = [
  'a[href]:not([disabled])',
  'button:not([disabled])',
  'input:not([disabled]):not([type=hidden])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
  '[contenteditable=true]',
  'audio[controls]',
  'video[controls]',
  'details > summary:first-of-type',
].join(', ');

function isDisabledControl(el: Element): boolean {
  return (
    (el instanceof HTMLButtonElement ||
      el instanceof HTMLInputElement ||
      el instanceof HTMLSelectElement ||
      el instanceof HTMLTextAreaElement ||
      el instanceof HTMLOptionElement) &&
    el.disabled
  );
}

function isVisible(el: Element): boolean {
  return typeof el.checkVisibility === 'function'
    ? el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })
    : true;
}

export function isTabbable(el: Element): el is HTMLElement {
  if (!el.matches(TABBABLE_SELECTOR)) return false;
  if (el.getAttribute('tabindex') === '-1') return false;
  if (el.hasAttribute('hidden')) return false;
  if (isDisabledControl(el)) return false;
  return isVisible(el);
}

export function getTabbables(
  container: ParentNode | null | undefined
): HTMLElement[] {
  if (!container) return [];
  return Array.from(container.querySelectorAll(TABBABLE_SELECTOR)).filter(
    isTabbable
  );
}

export function focusFirst(container: HTMLElement): boolean {
  const tabbables = getTabbables(container);
  const target: HTMLElement = tabbables[0] ?? container;
  if (target === container && container.getAttribute('tabindex') === null) {
    container.tabIndex = -1;
  }
  target.focus();
  return document.activeElement === target;
}
