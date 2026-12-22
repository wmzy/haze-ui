
import type { Rgb } from './color-math';

import { clamp, quantize } from '../../utils/math';

import { formatColor, parseColor, rgbHexKey } from './color-math';

type GradientStop = { color: string; position: number };

export type Gradient = { angle: number; stops: GradientStop[] };

export type ColorPickerPreset =
  | string
  | { label?: string; colors: string[] }
  | { label?: string; gradient: string };

export function fmtNum(value: number): string {
  return String(quantize(value, 100));
}

function splitArgs(input: string): string[] | null {
  const parts: string[] = [];
  let depth = 0;
  let current = '';
  for (const ch of input) {
    if (ch === '(') depth += 1;
    else if (ch === ')') {
      depth -= 1;
      if (depth < 0) return null;
    } else if (ch === ',' && depth === 0) {
      if (current.trim() === '') return null;
      parts.push(current.trim());
      current = '';
      continue;
    }
    current += ch;
  }
  if (depth !== 0 || current.trim() === '') return null;
  parts.push(current.trim());
  return parts;
}

const ANGLE_DEG_RE = /^(-?\d*\.?\d+)(deg)?$/;
const TO_KEYWORDS_RE = /^to\s+(top|bottom|right|left)(?:\s+(top|bottom|right|left))?$/;

function parseAngleArg(arg: string): number | null {
  const deg = ANGLE_DEG_RE.exec(arg);
  if (deg) return Number(deg[1]);

  const keywords = TO_KEYWORDS_RE.exec(arg);
  if (keywords) {
    const dx = keywords.includes('right') ? 1 : keywords.includes('left') ? -1 : 0;
    const dy = keywords.includes('bottom') ? 1 : keywords.includes('top') ? -1 : 0;
    if (dx !== 0 || dy !== 0) {
      return (Math.atan2(dx, -dy) * 180) / Math.PI;
    }
  }
  return null;
}

const STOP_RE = /^(.+?)\s+(-?\d*\.?\d+)\s*%?$/;

function parseStopArg(arg: string): { color: Rgb; position: number | null } | null {
  const match = STOP_RE.exec(arg);
  const [colorPart, positionPart] =
    match === null ? [arg, null] : [match[1] ?? '', Number(match[2])];
  const parsed = parseColor(colorPart);
  if (!parsed) return null;
  return {
    color: parsed.rgb,
    position: positionPart === null || !Number.isFinite(positionPart) ? null : positionPart,
  };
}

function fillMissingPositions(positions: (number | null)[]): number[] {
  const n = positions.length;
  if (n <= 1) return positions.map((p) => p ?? 0);
  const resolved = [...positions];
  if (resolved[0] === null) resolved[0] = 0;
  if (resolved[n - 1] === null) resolved[n - 1] = 100;
  let start = 0;
  while (start < n) {
    if (resolved[start] !== null) {
      start += 1;
      continue;
    }
    let end = start;
    while (resolved[end] === null) end += 1;
    const from = resolved[start - 1] ?? 0;
    const to = resolved[end] ?? 100;
    for (let k = start; k < end; k++) {
      resolved[k] = from + ((to - from) * (k - start + 1)) / (end - start + 1);
    }
    start = end;
  }
  return resolved as number[];
}

export function normalizeGradient(gradient: Gradient): Gradient {
  const stops = gradient.stops
    .map((stop) => ({ color: stop.color, position: clamp(stop.position, 0, 100) }))
    .sort((a, b) => a.position - b.position);
  const deduped = stops.filter(
    (stop, index) =>
      index === 0 ||
      stop.position !== stops[index - 1]?.position ||
      rgbHexKey(parseColor(stop.color)?.rgb ?? {r: 0, g: 0, b: 0}) !==
        rgbHexKey(parseColor(stops[index - 1]?.color ?? '')?.rgb ?? {r: 0, g: 0, b: 0})
  );
  return {
    angle: (((gradient.angle % 360) + 360) % 360),
    stops: deduped,
  };
}

export function parseGradient(input: string): Gradient | null {
  const raw = input.trim();
  const wrapper = /^linear-gradient\((.*)\)$/i.exec(raw);
  if (!wrapper) return null;
  const args = splitArgs(wrapper[1] ?? '');
  if (args === null || args.length < 2) return null;

  const firstAngle = parseAngleArg(args[0] ?? '');
  const angle = firstAngle === null ? 180 : firstAngle;
  const stopArgs = firstAngle === null ? args : args.slice(1);

  const parsedStops = stopArgs
    .map((arg) => parseStopArg(arg))
    .filter((stop): stop is { color: Rgb; position: number | null } => stop !== null);
  if (parsedStops.length < 2) return null;

  const positions = fillMissingPositions(parsedStops.map((stop) => stop.position));
  return normalizeGradient({
    angle,
    stops: parsedStops.map((stop, index) => ({
      color: formatColor(stop.color, 'hex', true),
      position: positions[index] ?? 0,
    })),
  });
}

export function serializeGradient(gradient: Gradient): string {
  const normalized = normalizeGradient(gradient);
  const stops = normalized.stops
    .map((stop) => `${stop.color} ${fmtNum(stop.position)}%`)
    .join(', ');
  return `linear-gradient(${fmtNum(normalized.angle)}deg, ${stops})`;
}

export function gradientFromColor(rgb: Rgb): Gradient {
  return {
    angle: 90,
    stops: [
      { color: formatColor(rgb, 'hex', true), position: 0 },
      { color: '#ffffff', position: 100 },
    ],
  };
}
