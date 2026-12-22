export type SignaturePoint = { x: number; y: number };

export function pointDistance(a: SignaturePoint, b: SignaturePoint): number {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

export function getCanvasPoint(
  clientX: number,
  clientY: number,
  rect: { left: number; top: number }
): SignaturePoint {
  return { x: clientX - rect.left, y: clientY - rect.top };
}

export function normalizeStroke(
  stroke: SignaturePoint[],
  minDistance: number
): SignaturePoint[] {
  const out: SignaturePoint[] = [];
  stroke.forEach((point, index) => {
    const last = index === stroke.length - 1;
    if (out.length === 0) {
      out.push(point);
      return;
    }
    const previous = out[out.length - 1];
    if (previous && (last || pointDistance(previous, point) >= minDistance)) {
      out.push(point);
    }
  });
  return out;
}

export function serializeStrokes(strokes: SignaturePoint[][]): string {
  return strokes
    .map((stroke) => stroke.map((p) => `${Math.round(p.x)},${Math.round(p.y)}`).join(' '))
    .join('|');
}
