import { getDirection } from './direction';

type ScrollLeftHost = {
  scrollLeft: number;
};

function horizontalIsRtl(
  el: ScrollLeftHost,
  rtl: boolean | undefined
): boolean {
  return rtl ?? getDirection(el instanceof Element ? el : null) === 'rtl';
}

export function readLogicalScrollLeft(
  el: ScrollLeftHost,
  rtl?: boolean
): number {
  return horizontalIsRtl(el, rtl) ? -el.scrollLeft : el.scrollLeft;
}

export function writeLogicalScrollLeft(
  el: ScrollLeftHost,
  value: number,
  rtl?: boolean
): void {
  el.scrollLeft = horizontalIsRtl(el, rtl) ? -value : value;
}
