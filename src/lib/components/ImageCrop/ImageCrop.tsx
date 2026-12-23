import type {
  ComponentPropsWithoutRef,
  CSSProperties,
  KeyboardEvent as ReactKeyboardEvent,
  PointerEvent as ReactPointerEvent,
  Ref,
} from 'react';
import type { ControlOrValue } from 'react-use-control';
import type { CropCorner, CropRect, NaturalSize } from './image-crop-geometry';

import { useCallback, useEffect, useId, useImperativeHandle, useRef, useState } from 'react';
import { css } from '@linaria/core';
import { useControl } from 'react-use-control';

import { useStrings } from '../LocaleProvider';
import { quantize } from '../../utils/math';
import { srOnly } from '../../utils/sr-only';
import { unsupportedNotice } from '../../utils/unsupported-skin';
import { usePointerDrag } from '../../utils/use-pointer-drag';

import {
  defaultRect,
  KEYBOARD_STEP,
  moveRect,
  normalizeRect,
  pointerToNormalized,
  resizeFromAnchor,
  resizeRect,
} from './image-crop-geometry';

type ImageCropProps = {
  src: string;
  alt: string;
  value?: ControlOrValue<CropRect>;
  onChange?: (rect: CropRect) => void;
  aspect?: number;
  shape?: 'rect' | 'circle';
  cropLabel?: string;
  unsupportedLabel?: string;
  errorLabel?: string;
  disabled?: boolean;
  crossOrigin?: 'anonymous' | 'use-credentials';
  className?: string;
  ref?: Ref<ImageCropHandle>;
} & Omit<ComponentPropsWithoutRef<'div'>, 'onChange'>;

type ImageCropHandle = {
  getCroppedCanvas: () => HTMLCanvasElement | null;
};

type DragState = {
  mode: 'move' | CropCorner;
  start: CropRect;
  origin: { x: number; y: number };
};

const CORNERS: readonly CropCorner[] = ['nw', 'ne', 'sw', 'se'];

const root = css`
  display: block;
  max-width: 100%;
  font-family: var(--haze-font-sans);
`;

const sourceClass = css`
  display: none;
`;

const frame = css`
  position: relative;
  overflow: hidden;
  border-radius: var(--haze-radius-md);
  background: var(--haze-color-bg-muted);
  user-select: none;
`;

const canvasClass = css`
  display: block;
  width: 100%;
  height: auto;
`;

const loading = css`
  box-sizing: border-box;
  width: 100%;
  aspect-ratio: 4 / 3;
  border-radius: var(--haze-radius-md);
  background: var(--haze-color-bg-subtle);
`;

const cropBox = css`
  position: absolute;
  box-sizing: border-box;
  border: 1px solid var(--haze-color-primary);
  border-radius: var(--haze-radius-sm);
  box-shadow: 0 0 0 9999px var(--haze-color-scrim);
  cursor: move;
  touch-action: none;

  &:focus-visible {
    outline: none;
    box-shadow:
      0 0 0 9999px var(--haze-color-scrim),
      inset 0 0 0 var(--haze-space-1) var(--haze-color-focus-ring);
  }

  &[aria-disabled='true'] {
    cursor: not-allowed;
  }

  @media (forced-colors: active) {
    border-color: Highlight;
    box-shadow: none;

    &:focus-visible {
      box-shadow: inset 0 0 0 var(--haze-space-1) Highlight;
    }
  }
`;

const cropCircle = css`
  border-radius: var(--haze-radius-full);
`;

const handleBase = css`
  position: absolute;
  width: var(--haze-space-6);
  height: var(--haze-space-6);
  touch-action: none;

  &::before {
    content: '';
    position: absolute;
    inset: calc((var(--haze-space-6) - var(--haze-space-2)) / 2);
    box-sizing: border-box;
    border: 1px solid var(--haze-color-primary);
    border-radius: var(--haze-radius-sm);
    background: var(--haze-color-bg);
  }

  @media (forced-colors: active) {
    &::before {
      border-color: CanvasText;
      background: CanvasText;
    }
  }
`;

const handlePositions: Record<CropCorner, string> = {
  nw: css`
    top: calc(var(--haze-space-6) / -2);
    left: calc(var(--haze-space-6) / -2);
    cursor: nw-resize;
  `,
  ne: css`
    top: calc(var(--haze-space-6) / -2);
    right: calc(var(--haze-space-6) / -2);
    cursor: ne-resize;
  `,
  sw: css`
    bottom: calc(var(--haze-space-6) / -2);
    left: calc(var(--haze-space-6) / -2);
    cursor: sw-resize;
  `,
  se: css`
    bottom: calc(var(--haze-space-6) / -2);
    right: calc(var(--haze-space-6) / -2);
    cursor: se-resize;
  `,
};

const noticeBox = css`
  box-sizing: border-box;
  width: 100%;
  aspect-ratio: 4 / 3;
`;

const percent = (value: number): string => `${quantize(value * 100, 100)}%`;

export default function ImageCrop({
  src,
  alt,
  value: valueControl,
  onChange,
  aspect,
  shape = 'rect',
  cropLabel,
  unsupportedLabel,
  errorLabel,
  disabled = false,
  crossOrigin,
  className,
  ref,
  ...rest
}: ImageCropProps) {
  const strings = useStrings('imageCrop');
  const resolvedCropLabel = cropLabel ?? strings.cropLabel;
  const resolvedUnsupportedLabel = unsupportedLabel ?? strings.unsupportedLabel;
  const resolvedErrorLabel = errorLabel ?? strings.errorLabel;
  const [stored, setStored] = useControl<CropRect | undefined>(
    valueControl,
    undefined
  );
  const [natural, setNatural] = useState<NaturalSize | null>(null);
  const [failed, setFailed] = useState(false);
  const [unsupported, setUnsupported] = useState(false);

  const imgRef = useRef<HTMLImageElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<DragState | null>(null);

  const descriptionId = useId();
  const [prevSrc, setPrevSrc] = useState(src);
  if (src !== prevSrc) {
    setPrevSrc(src);
    setNatural(null);
    setFailed(false);
  }

  const rect: CropRect | undefined =
    natural === null
      ? undefined
      : normalizeRect(stored ?? defaultRect(aspect, natural), aspect, natural);

  const rectRef = useRef<CropRect | undefined>(undefined);
  useEffect(() => {
    rectRef.current = rect;
  }, [rect]);

  const commit = useCallback(
    (next: CropRect) => {
      if (
        rect?.x === next.x &&
        rect.y === next.y &&
        rect.width === next.width &&
        rect.height === next.height
      ) {
        return;
      }
      setStored(next);
      onChange?.(next);
    },
    [rect, setStored, onChange]
  );

  useEffect(() => {
    if (natural === null) return;
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (canvas === null || img === null) return;
    canvas.width = natural.width;
    canvas.height = natural.height;
    const ctx = canvas.getContext('2d');
    setUnsupported(ctx === null);
    if (ctx === null) return;
    ctx.drawImage(img, 0, 0, natural.width, natural.height);
  }, [natural]);

  const handleLoad = () => {
    const img = imgRef.current;
    if (img === null) return;
    const size = { width: img.naturalWidth, height: img.naturalHeight };
    if (size.width === 0 || size.height === 0) {
      setFailed(true);
      return;
    }
    setNatural(size);
    setFailed(false);
  };

  const handleError = () => setFailed(true);

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (disabled || rect === undefined || natural === null) return;
    const { key, shiftKey } = event;
    const dx =
      key === 'ArrowRight' ? KEYBOARD_STEP : key === 'ArrowLeft' ? -KEYBOARD_STEP : 0;
    const dy =
      key === 'ArrowDown' ? KEYBOARD_STEP : key === 'ArrowUp' ? -KEYBOARD_STEP : 0;
    if (dx === 0 && dy === 0) return;
    event.preventDefault();
    commit(
      shiftKey
        ? resizeRect(rect, dx, dy, aspect, natural)
        : moveRect(rect, dx, dy)
    );
  };

  const cropDrag = usePointerDrag<
    HTMLElement,
    { mode: DragState['mode']; x: number; y: number }
  >(
    (event) => {
      if (
        dragRef.current === null &&
        (event.button !== 0 || disabled || rect === undefined)
      ) {
        return null;
      }
      const frameBox = frameRef.current?.getBoundingClientRect();
      if (frameBox === undefined) return null;
      const corner = event.currentTarget.dataset.corner as CropCorner | undefined;
      const pointer = pointerToNormalized(event.clientX, event.clientY, frameBox);
      return { mode: corner ?? 'move', x: pointer.x, y: pointer.y };
    },
    (value) => {
      const drag = dragRef.current;
      if (drag === null) {
        if (rect === undefined) return;
        dragRef.current = {
          mode: value.mode,
          start: rect,
          origin: { x: value.x, y: value.y },
        };
        return;
      }
      if (natural === null) return;
      commit(
        drag.mode === 'move'
          ? moveRect(drag.start, value.x - drag.origin.x, value.y - drag.origin.y)
          : resizeFromAnchor(drag.start, drag.mode, value, aspect, natural)
      );
    },
    () => {
      dragRef.current = null;
    }
  );

  const ownEvent = (
    event: ReactPointerEvent<HTMLDivElement>
  ): boolean => event.target === event.currentTarget;

  const getCroppedCanvas = useCallback((): HTMLCanvasElement | null => {
    const img = imgRef.current;
    if (img === null || natural === null) return null;
    const crop =
      rectRef.current ?? normalizeRect(defaultRect(aspect, natural), aspect, natural);
    const sx = crop.x * natural.width;
    const sy = crop.y * natural.height;
    const sw = crop.width * natural.width;
    const sh = crop.height * natural.height;
    const width = Math.max(1, Math.round(sw));
    const height = Math.max(1, Math.round(sh));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (ctx === null) return null;
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, width, height);
    return canvas;
  }, [aspect, natural]);

  useImperativeHandle(ref, () => ({ getCroppedCanvas }), [getCroppedCanvas]);

  const boxStyle: CSSProperties | undefined =
    rect === undefined
      ? undefined
      : {
          left: percent(rect.x),
          top: percent(rect.y),
          width: percent(rect.width),
          height: percent(rect.height),
        };

  return (
    <div data-slot="image-crop" x-class={[root, className]} {...rest}>
      <img
        ref={imgRef}
        data-slot="source"
        x-class={[sourceClass]}
        src={src}
        alt=""
        aria-hidden="true"
        draggable={false}
        crossOrigin={crossOrigin}
        onLoad={handleLoad}
        onError={handleError}
      />
      {failed ? (
        <div data-slot="error-notice" role="status" x-class={[unsupportedNotice, noticeBox]}>
          {resolvedErrorLabel}
        </div>
      ) : unsupported ? (
        <div data-slot="unsupported-notice" role="status" x-class={[unsupportedNotice, noticeBox]}>
          {resolvedUnsupportedLabel}
        </div>
      ) : natural === null ? (
        <div data-slot="loading" aria-hidden="true" x-class={[loading]} />
      ) : (
        <div ref={frameRef} data-slot="crop-frame" x-class={[frame]}>
          <canvas
            ref={canvasRef}
            data-slot="canvas"
            x-class={[canvasClass]}
            role="img"
            aria-label={alt}
          />
          <div
            data-slot="crop-box"
            data-shape={shape}
            x-class={[cropBox, shape === 'circle' && cropCircle]}
            role="group"
            aria-label={resolvedCropLabel}
            aria-describedby={descriptionId}
            aria-disabled={disabled || undefined}
            tabIndex={disabled ? -1 : 0}
            style={boxStyle}
            onKeyDown={handleKeyDown}
            onPointerDown={cropDrag.onPointerDown}
            onPointerMove={(event) => {
              if (ownEvent(event)) cropDrag.onPointerMove(event);
            }}
            onPointerUp={(event) => {
              if (ownEvent(event)) cropDrag.onPointerUp(event);
            }}
            onPointerCancel={(event) => {
              if (ownEvent(event)) cropDrag.onPointerUp(event);
            }}
          >
            {CORNERS.map((corner) => (
              <span
                key={corner}
                data-slot="crop-handle"
                data-corner={corner}
                aria-hidden="true"
                x-class={[handleBase, handlePositions[corner]]}
                onPointerDown={(event) => {
                  event.stopPropagation();
                  cropDrag.onPointerDown(event);
                }}
                onPointerMove={cropDrag.onPointerMove}
                onPointerUp={cropDrag.onPointerUp}
                onPointerCancel={cropDrag.onPointerUp}
              />
            ))}
          </div>
          <span data-slot="crop-description" id={descriptionId} x-class={[srOnly]}>
            {rect === undefined
              ? ''
              : `Crop starts ${Math.round(rect.x * 100)}% from the left and ${Math.round(
                  rect.y * 100
                )}% from the top, covering ${Math.round(
                  rect.width * 100
                )}% of the width and ${Math.round(
                  rect.height * 100
                )}% of the height. Arrow keys move the crop. Shift and arrow keys resize it.`}
          </span>
        </div>
      )}
    </div>
  );
}

export type { ImageCropProps, ImageCropHandle };
export type { CropRect } from './image-crop-geometry';
