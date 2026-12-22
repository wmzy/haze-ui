import type {
  ComponentPropsWithoutRef,
  PointerEvent as ReactPointerEvent,
} from 'react';
import type { ControlOrValue } from 'react-use-control';
import type { SignaturePoint } from './signature-points';

import { useCallback, useEffect, useRef, useState } from 'react';
import { css } from '@linaria/core';
import { useControl } from 'react-use-control';

import { useStrings } from '../LocaleProvider';
import { focusWithinRing } from '../../utils/field-skin';
import { focusRingVisible } from '../../utils/focus-ring';
import { unsupportedNotice } from '../../utils/unsupported-skin';
import { usePointerDrag } from '../../utils/use-pointer-drag';

import {
  getCanvasPoint,
  normalizeStroke,
  pointDistance,
  serializeStrokes,
} from './signature-points';


type SignatureProps = {
  value?: ControlOrValue<string>;
  onChange?: (value: string) => void;
  clearLabel?: string;
  undoLabel?: string;
  unsupportedLabel?: string;
  width?: number;
  height?: number;
  disabled?: boolean;
  penColor?: string;
  penWidth?: number;
} & Omit<ComponentPropsWithoutRef<'div'>, 'onChange'>;

const DEFAULT_PEN_FALLBACK = '#1f2937';
const MIN_POINT_DISTANCE = 1.5;

const root = css`
  display: inline-flex;
  flex-direction: column;
  gap: var(--haze-space-2);
  font-family: var(--haze-font-sans);
`;

const canvasFrame = css`
  border: 1px solid var(--haze-color-border);
  border-radius: var(--haze-radius-md);
  background: var(--haze-color-bg);
  overflow: hidden;
  transition: border-color var(--haze-duration-fast);
`;

const canvasClass = css`
  display: block;
  cursor: crosshair;
  touch-action: none;

  &[data-disabled='true'] {
    cursor: not-allowed;
    pointer-events: none;
    opacity: 0.6;
  }
`;

const toolbar = css`
  display: flex;
  gap: var(--haze-space-2);
`;

const toolButton = css`
  display: inline-flex;
  align-items: center;
  gap: var(--haze-space-1);
  padding: var(--haze-space-1) var(--haze-space-3);
  border: 1px solid var(--haze-color-border);
  border-radius: var(--haze-radius-md);
  background: var(--haze-color-bg);
  color: var(--haze-color-text-secondary);
  font-size: var(--haze-text-sm);
  line-height: var(--haze-leading-tight);
  cursor: pointer;
  transition:
    background var(--haze-duration-fast),
    color var(--haze-duration-fast),
    border-color var(--haze-duration-fast);

  &:hover:enabled {
    border-color: var(--haze-color-border-hover);
    color: var(--haze-color-text);
    background: var(--haze-color-bg-subtle);
  }


  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

export default function Signature({
  value: valueControl,
  onChange,
  clearLabel,
  undoLabel,
  unsupportedLabel,
  width = 320,
  height = 160,
  disabled = false,
  penColor,
  penWidth = 2,
  className,
  ...rest
}: SignatureProps) {
  const strings = useStrings('signature');
  const resolvedClearLabel = clearLabel ?? strings.clear;
  const resolvedUndoLabel = undoLabel ?? strings.undo;
  const resolvedUnsupportedLabel = unsupportedLabel ?? strings.unsupported;
  const [, setValue] = useControl(valueControl, '');
  const [strokeCount, setStrokeCount] = useState(0);
  const [unsupported, setUnsupported] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null);
  const strokesRef = useRef<SignaturePoint[][]>([]);
  const strokeOpenRef = useRef(false);
  const penColorRef = useRef<string>(DEFAULT_PEN_FALLBACK);
  const committedRef = useRef<string>('');

  const resolvePenColor = useCallback((): string => {
    if (penColor) return penColor;
    const canvas = canvasRef.current;
    const token = canvas
      ? getComputedStyle(canvas).getPropertyValue('--haze-color-text').trim()
      : '';
    return token || DEFAULT_PEN_FALLBACK;
  }, [penColor]);

  const drawSegment = useCallback(
    (from: SignaturePoint, to: SignaturePoint) => {
      const ctx = ctxRef.current;
      if (!ctx) return;
      ctx.strokeStyle = penColorRef.current;
      ctx.lineWidth = penWidth;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
      ctx.stroke();
    },
    [penWidth]
  );

  const drawDot = useCallback(
    (point: SignaturePoint) => {
      const ctx = ctxRef.current;
      if (!ctx) return;
      ctx.fillStyle = penColorRef.current;
      ctx.beginPath();
      ctx.arc(point.x, point.y, penWidth / 2, 0, Math.PI * 2);
      ctx.fill();
    },
    [penWidth]
  );

  const redraw = useCallback(() => {
    const ctx = ctxRef.current;
    const canvas = canvasRef.current;
    if (!ctx || !canvas) return;
    ctx.clearRect(0, 0, width, height);
    penColorRef.current = resolvePenColor();
    for (const stroke of strokesRef.current) {
      if (stroke.length === 0) continue;
      drawDot(stroke[0]!);
      for (let i = 1; i < stroke.length; i += 1) {
        drawSegment(stroke[i - 1]!, stroke[i]!);
      }
    }
  }, [width, height, resolvePenColor, drawDot, drawSegment]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ratio = typeof window === 'undefined' ? 1 : window.devicePixelRatio || 1;
    canvas.width = Math.max(1, Math.round(width * ratio));
    canvas.height = Math.max(1, Math.round(height * ratio));
    const ctx = canvas.getContext('2d');
    ctxRef.current = ctx;
    setUnsupported(!ctx);
    if (!ctx) return;
    ctx.scale(ratio, ratio);
    redraw();
  }, [width, height, redraw]);

  const commit = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !ctxRef.current) return;
    const serialized = serializeStrokes(strokesRef.current);
    if (serialized === committedRef.current) return;
    committedRef.current = serialized;
    const next = strokesRef.current.length > 0 ? canvas.toDataURL('image/png') : '';
    setValue(next);
    onChange?.(next);
  }, [setValue, onChange]);

  const canvasDrag = usePointerDrag<HTMLCanvasElement, SignaturePoint>(
    (event) => {
      if (!strokeOpenRef.current && (disabled || !ctxRef.current)) return null;
      const canvas = canvasRef.current;
      if (!canvas) return null;
      return getCanvasPoint(
        event.clientX,
        event.clientY,
        canvas.getBoundingClientRect()
      );
    },
    (point) => {
      if (!strokeOpenRef.current) {
        strokeOpenRef.current = true;
        penColorRef.current = resolvePenColor();
        strokesRef.current = [...strokesRef.current, [point]];
        setStrokeCount(strokesRef.current.length);
        drawDot(point);
        return;
      }
      const strokes = strokesRef.current;
      const stroke = strokes[strokes.length - 1];
      const last = stroke?.[stroke.length - 1];
      if (!last) return;
      if (pointDistance(last, point) < 0.5) return;
      strokesRef.current = [...strokes.slice(0, -1), [...stroke, point]];
      drawSegment(last, point);
    },
    () => {
      strokeOpenRef.current = false;
      const strokes = strokesRef.current;
      const stroke = strokes[strokes.length - 1];
      if (stroke) {
        strokesRef.current = [
          ...strokes.slice(0, -1),
          normalizeStroke(stroke, MIN_POINT_DISTANCE),
        ];
      }
      commit();
    }
  );

  const handlePointerDown = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (strokeOpenRef.current) return;
    canvasDrag.onPointerDown(event);
  };

  const handlePointerCancel = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    canvasDrag.onPointerUp(event);
  };

  const handleUndo = () => {
    if (disabled || strokesRef.current.length === 0) return;
    strokesRef.current = strokesRef.current.slice(0, -1);
    setStrokeCount(strokesRef.current.length);
    redraw();
    commit();
  };

  const handleClear = () => {
    if (disabled) return;
    if (strokesRef.current.length === 0) return;
    strokesRef.current = [];
    setStrokeCount(0);
    redraw();
    commit();
  };

  if (unsupported) {
    return (
      <div data-slot='signature' x-class={[root, className]} {...rest}>
        <div
          data-slot='unsupported-notice'
          x-class={[unsupportedNotice]}
          style={{ width: `${width}px`, height: `${height}px` }}
          role='status'
        >
          {resolvedUnsupportedLabel}
        </div>
      </div>
    );
  }

  return (
    <div data-slot='signature' x-class={[root, className]} {...rest}>
      <div data-slot='canvas-frame' x-class={[canvasFrame, focusWithinRing]}>
        <canvas
          ref={canvasRef}
          data-slot='canvas'
          x-class={[canvasClass]}
          style={{ width: `${width}px`, height: `${height}px` }}
          data-disabled={disabled}
          onPointerDown={handlePointerDown}
          onPointerMove={canvasDrag.onPointerMove}
          onPointerUp={canvasDrag.onPointerUp}
          onPointerCancel={handlePointerCancel}
        />
      </div>
      <div data-slot='actions' x-class={[toolbar]}>
        <button
          type='button'
          data-slot='undo-button'
          x-class={[toolButton, focusRingVisible]}
          onClick={handleUndo}
          disabled={disabled || strokeCount === 0}
        >
          <svg
            data-slot='icon'
            width='14'
            height='14'
            viewBox='0 0 24 24'
            fill='none'
            stroke='currentColor'
            strokeWidth='2'
            strokeLinecap='round'
            strokeLinejoin='round'
            aria-hidden='true'
          >
            <path d='M9 14 4 9l5-5' />
            <path d='M4 9h10.5a5.5 5.5 0 0 1 0 11H11' />
          </svg>
          {resolvedUndoLabel}
        </button>
        <button
          type='button'
          data-slot='clear-button'
          x-class={[toolButton, focusRingVisible]}
          onClick={handleClear}
          disabled={disabled || strokeCount === 0}
        >
          <svg
            data-slot='icon'
            width='14'
            height='14'
            viewBox='0 0 24 24'
            fill='none'
            stroke='currentColor'
            strokeWidth='2'
            strokeLinecap='round'
            strokeLinejoin='round'
            aria-hidden='true'
          >
            <path d='M3 6h18' />
            <path d='M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6' />
            <path d='M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2' />
          </svg>
          {resolvedClearLabel}
        </button>
      </div>
    </div>
  );
}

export type { SignatureProps };
