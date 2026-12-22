
import { clamp, quantize } from '../../utils/math';

export type CropRect = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type NaturalSize = { width: number; height: number };

export type CropCorner = 'nw' | 'ne' | 'sw' | 'se';

export const MIN_CROP = 0.05;

export const KEYBOARD_STEP = 0.01;

const isLocked = (aspect: number | undefined): aspect is number =>
  aspect !== undefined && aspect > 0;

const aspectFactor = (aspect: number, natural: NaturalSize): number =>
  natural.width / (aspect * natural.height);

export function fitAspect(
  rect: CropRect,
  aspect: number,
  natural: NaturalSize
): CropRect {
  const factor = aspectFactor(aspect, natural);
  const width = clamp(rect.width, MIN_CROP, 1);
  let height = width * factor;
  let fittedWidth = width;
  if (height > 1) {
    height = 1;
    fittedWidth = clamp(1 / factor, MIN_CROP, 1);
  }
  return {
    x: quantize(clamp(rect.x, 0, 1 - fittedWidth)),
    y: quantize(clamp(rect.y, 0, 1 - height)),
    width: quantize(fittedWidth),
    height: quantize(height),
  };
}

export function normalizeRect(
  rect: CropRect,
  aspect: number | undefined,
  natural: NaturalSize
): CropRect {
  if (isLocked(aspect)) return fitAspect(rect, aspect, natural);
  const width = clamp(rect.width, MIN_CROP, 1);
  const height = clamp(rect.height, MIN_CROP, 1);
  return {
    x: quantize(clamp(rect.x, 0, 1 - width)),
    y: quantize(clamp(rect.y, 0, 1 - height)),
    width: quantize(width),
    height: quantize(height),
  };
}

export function defaultRect(
  aspect: number | undefined,
  natural: NaturalSize
): CropRect {
  const fitted = normalizeRect(
    { x: 0.1, y: 0.1, width: 0.8, height: 0.8 },
    aspect,
    natural
  );
  return {
    x: quantize((1 - fitted.width) / 2),
    y: quantize((1 - fitted.height) / 2),
    width: fitted.width,
    height: fitted.height,
  };
}

export function moveRect(rect: CropRect, dx: number, dy: number): CropRect {
  return {
    x: quantize(clamp(rect.x + dx, 0, 1 - rect.width)),
    y: quantize(clamp(rect.y + dy, 0, 1 - rect.height)),
    width: rect.width,
    height: rect.height,
  };
}

export function resizeRect(
  rect: CropRect,
  dw: number,
  dh: number,
  aspect: number | undefined,
  natural: NaturalSize
): CropRect {
  if (isLocked(aspect)) {
    const factor = aspectFactor(aspect, natural);
    const width = clamp(rect.width + dw + dh / factor, MIN_CROP, 1);
    return fitAspect({ ...rect, width }, aspect, natural);
  }
  const width = clamp(rect.width + dw, MIN_CROP, 1);
  const height = clamp(rect.height + dh, MIN_CROP, 1);
  return {
    x: quantize(clamp(rect.x, 0, 1 - width)),
    y: quantize(clamp(rect.y, 0, 1 - height)),
    width: quantize(width),
    height: quantize(height),
  };
}

export function resizeFromAnchor(
  start: CropRect,
  corner: CropCorner,
  pointer: { x: number; y: number },
  aspect: number | undefined,
  natural: NaturalSize
): CropRect {
  const anchorLeft =
    corner === 'nw' || corner === 'sw' ? start.x + start.width : start.x;
  const anchorTop =
    corner === 'nw' || corner === 'ne' ? start.y + start.height : start.y;
  const maxWidth =
    corner === 'nw' || corner === 'sw' ? anchorLeft : 1 - anchorLeft;
  const maxHeight =
    corner === 'nw' || corner === 'ne' ? anchorTop : 1 - anchorTop;

  let width = clamp(
    Math.abs(pointer.x - anchorLeft),
    Math.min(MIN_CROP, maxWidth),
    maxWidth
  );
  let height = clamp(
    Math.abs(pointer.y - anchorTop),
    Math.min(MIN_CROP, maxHeight),
    maxHeight
  );

  if (isLocked(aspect)) {
    const factor = aspectFactor(aspect, natural);
    height = width * factor;
    if (height > maxHeight) {
      height = maxHeight;
      width = clamp(
        height / factor,
        Math.min(MIN_CROP, maxWidth),
        maxWidth
      );
    }
  }
  return {
    x: quantize(corner === 'nw' || corner === 'sw' ? anchorLeft - width : anchorLeft),
    y: quantize(corner === 'nw' || corner === 'ne' ? anchorTop - height : anchorTop),
    width: quantize(width),
    height: quantize(height),
  };
}

export function pointerToNormalized(
  clientX: number,
  clientY: number,
  frame: DOMRect
): { x: number; y: number } {
  return {
    x: (clientX - frame.left) / Math.max(frame.width, 1),
    y: (clientY - frame.top) / Math.max(frame.height, 1),
  };
}
