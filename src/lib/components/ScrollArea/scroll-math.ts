
import { clamp } from '../../utils/math';
import {
  readLogicalScrollLeft,
  writeLogicalScrollLeft,
} from '../../utils/scroll-offset';

export type Orientation = 'vertical' | 'horizontal';

export const MIN_THUMB_SIZE = 24;

type ScrollElementLike = {
  clientHeight: number;
  scrollHeight: number;
  scrollTop: number;
  clientWidth: number;
  scrollWidth: number;
  scrollLeft: number;
};

export { clamp };

type AxisGeometryInput = {
  viewportSize: number;
  scrollSize: number;
  trackSize: number;
  scrollOffset: number;
  minThumbSize?: number;
  rtl?: boolean;
};

type AxisGeometry = {
  scrollable: boolean;
  ratio: number;
  thumbSize: number;
  thumbOffset: number;
  maxScroll: number;
  maxThumbOffset: number;
};

export function axisGeometry(input: AxisGeometryInput): AxisGeometry {
  const {
    viewportSize,
    scrollSize,
    trackSize,
    scrollOffset,
    minThumbSize = MIN_THUMB_SIZE,
    rtl = false,
  } = input;
  const maxScroll = Math.max(0, scrollSize - viewportSize);
  if (maxScroll <= 0 || trackSize <= 0) {
    return {
      scrollable: false,
      ratio: 1,
      thumbSize: 0,
      thumbOffset: 0,
      maxScroll: 0,
      maxThumbOffset: 0,
    };
  }
  const ratio = clamp(viewportSize / scrollSize, 0, 1);
  const thumbSize = clamp(
    ratio * trackSize,
    Math.min(minThumbSize, trackSize),
    trackSize
  );
  const maxThumbOffset = trackSize - thumbSize;
  const progress = clamp(scrollOffset / maxScroll, 0, 1);
  const logical = progress * maxThumbOffset;
  return {
    scrollable: true,
    ratio,
    thumbSize,
    thumbOffset: rtl ? maxThumbOffset - logical : logical,
    maxScroll,
    maxThumbOffset,
  };
}

function scrollForThumbOffset(
  thumbOffset: number,
  geometry: AxisGeometry,
  rtl: boolean
): number {
  if (geometry.maxThumbOffset <= 0) return 0;
  const progress = clamp(thumbOffset / geometry.maxThumbOffset, 0, 1);
  const logical = rtl ? 1 - progress : progress;
  return logical * geometry.maxScroll;
}

type ThumbDragInput = {
  thumbStart: number;
  pointerDelta: number;
  viewportSize: number;
  scrollSize: number;
  trackSize: number;
  minThumbSize?: number;
  rtl?: boolean;
};

export function thumbDragToScroll(input: ThumbDragInput): number {
  const geometry = axisGeometry({ ...input, scrollOffset: 0 });
  if (!geometry.scrollable) return 0;
  const target = clamp(
    input.thumbStart + (input.rtl ? -input.pointerDelta : input.pointerDelta),
    0,
    geometry.maxThumbOffset
  );
  return scrollForThumbOffset(target, geometry, input.rtl ?? false);
}

type TrackPageInput = {
  trackPos: number;
  thumbOffset: number;
  thumbSize: number;
  scrollOffset: number;
  viewportSize: number;
  scrollSize: number;
};

export function trackPageToScroll(input: TrackPageInput): number {
  const maxScroll = Math.max(0, input.scrollSize - input.viewportSize);
  if (maxScroll <= 0) return input.scrollOffset;
  const thumbCenter = input.thumbOffset + input.thumbSize / 2;
  const forward = input.trackPos > thumbCenter;
  return clamp(
    input.scrollOffset + (forward ? input.viewportSize : -input.viewportSize),
    0,
    maxScroll
  );
}

type ViewportAxis = {
  viewportSize: number;
  scrollSize: number;
  scrollOffset: number;
};

export function readViewportAxis(
  el: ScrollElementLike,
  orientation: Orientation,
  rtl: boolean
): ViewportAxis {
  if (orientation === 'vertical') {
    return {
      viewportSize: el.clientHeight,
      scrollSize: el.scrollHeight,
      scrollOffset: el.scrollTop,
    };
  }
  return {
    viewportSize: el.clientWidth,
    scrollSize: el.scrollWidth,
    scrollOffset: readLogicalScrollLeft(el, rtl),
  };
}

export function writeViewportAxis(
  el: { scrollTop: number; scrollLeft: number },
  orientation: Orientation,
  rtl: boolean,
  value: number
): void {
  if (orientation === 'vertical') {
    el.scrollTop = value;
  } else {
    writeLogicalScrollLeft(el, value, rtl);
  }
}
