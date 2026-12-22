
export const AUTO_SCROLL_EDGE = 48;
const AUTO_SCROLL_STEP = 10;

export function edgeScrollDelta(
  stripRect: { left: number; right: number },
  pointerX: number
): number {
  if (pointerX >= stripRect.right - AUTO_SCROLL_EDGE) return AUTO_SCROLL_STEP;
  if (pointerX <= stripRect.left + AUTO_SCROLL_EDGE) return -AUTO_SCROLL_STEP;
  return 0;
}
