
export function capturePointer(el: Element, pointerId: number): void {
  if (typeof el.setPointerCapture !== 'function') return;
  try {
    el.setPointerCapture(pointerId);
  } catch {
  }
}

export function releasePointerCaptureSafe(el: Element, pointerId: number): void {
  if (typeof el.releasePointerCapture !== 'function') return;
  if (typeof el.hasPointerCapture === 'function' && !el.hasPointerCapture(pointerId)) return;
  try {
    el.releasePointerCapture(pointerId);
  } catch {
  }
}
