
export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function quantize(value: number, magnitude = 1e6): number {
  return Math.round(value * magnitude) / magnitude;
}
