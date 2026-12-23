import type {
  KeyboardEvent as ReactKeyboardEvent,
  PointerEvent as ReactPointerEvent,
} from 'react';
import type { ControlOrValue } from 'react-use-control';

import type { GalleryImage } from './ImageGalleryContext';

import { css } from '@linaria/core';
import { useEffect, useRef, useState } from 'react';
import { useControl } from 'react-use-control';

import { useStrings } from '../LocaleProvider/useStrings';
import { formatString } from '../LocaleProvider/locale';
import {
  ChevronLeft,
  ChevronRight,
  RotateCw,
  X,
  ZoomIn,
  ZoomOut,
} from '../../icons';
import { focusRingVisible } from '../../utils/focus-ring';
import { useNativeDialogShell } from '../../utils/native-dialog';
import { useMergedRefs } from '../../utils/refs';
import { usePointerDrag } from '../../utils/use-pointer-drag';
import { quietIconButton } from '../../utils/quiet-button-skin';


const SCALE_MIN = 0.25;
const SCALE_MAX = 4;
const SCALE_STEP = 0.25;
const ROTATE_STEP = 90;

const clampScale = (value: number): number =>
  Math.min(SCALE_MAX, Math.max(SCALE_MIN, value));

type ImagePreviewProps = {
  src: string;
  alt: string;
  open?: ControlOrValue<boolean>;
  zoom?: boolean;
  rotate?: boolean;
  images?: readonly GalleryImage[];
  index?: ControlOrValue<number>;
  showThumbnails?: boolean;
  viewTransition?: boolean;
};

const overlay = css`
  border: none;
  border-radius: var(--haze-radius-none);
  padding: 0;
  background: transparent;
  color: var(--haze-color-text);
  font-family: var(--haze-font-sans);
  width: 100vw;
  height: 100vh;
  max-width: 100vw;
  max-height: 100vh;
  margin: 0;
  overflow: hidden;

  &[open] {
    display: flex;
    align-items: center;
    justify-content: center;
  }

  &::backdrop {
    background: var(--haze-color-scrim-strong);
  }

  &[open][data-state='open'] {
    animation: haze-image-preview-in var(--haze-duration-normal)
      var(--haze-ease);
  }

  &[open][data-state='closed'] {
    animation: haze-image-preview-out var(--haze-duration-fast)
      var(--haze-ease);
  }

  &[open][data-state='open']::backdrop {
    animation: haze-image-backdrop-in var(--haze-duration-normal)
      var(--haze-ease);
  }

  &[open][data-state='closed']::backdrop {
    animation: haze-image-backdrop-out var(--haze-duration-fast)
      var(--haze-ease);
  }

  @keyframes haze-image-preview-in {
    from {
      opacity: 0;
    }
  }

  @keyframes haze-image-preview-out {
    to {
      opacity: 0;
    }
  }

  @keyframes haze-image-backdrop-in {
    from {
      opacity: 0;
    }
  }

  @keyframes haze-image-backdrop-out {
    to {
      opacity: 0;
    }
  }
`;

const previewImg = css`
  max-width: 90%;
  max-height: 90%;
  object-fit: contain;
  transform-origin: center;
  user-select: none;
  touch-action: none;
`;

const imgPannable = css`
  cursor: grab;
`;

const imgPanning = css`
  cursor: grabbing;
`;

const imgAnimated = css`
  transition: transform var(--haze-duration-normal) var(--haze-ease);
`;

const chromeStrip = css`
  position: absolute;
  left: 0;
  right: 0;
  margin-inline: auto;
  width: fit-content;
  border: 1px solid var(--haze-color-border);
  border-radius: var(--haze-radius-lg);
  background: var(--haze-color-bg);
  box-shadow: var(--haze-shadow-lg);
`;

const toolbar = css`
  top: var(--haze-space-4);
  display: flex;
  align-items: center;
  gap: var(--haze-space-1);
  padding: var(--haze-space-1);
`;

const toolButton = css`
  width: var(--haze-space-8);
  height: var(--haze-space-8);
  padding: 0;
  border-radius: var(--haze-radius-md);
  font-family: var(--haze-font-sans);
  font-size: var(--haze-text-sm);
  font-weight: var(--haze-weight-medium);
  line-height: 1;

  & svg {
    width: var(--haze-space-5);
    height: var(--haze-space-5);
  }

  &:disabled {
    cursor: not-allowed;
  }
`;

const navButton = css`
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: var(--haze-space-10);
  height: var(--haze-space-10);
  padding: 0;
  border-radius: var(--haze-radius-full);

  & svg {
    width: var(--haze-space-5);
    height: var(--haze-space-5);
  }
`;

const navPrev = css`
  left: var(--haze-space-4);
`;

const navNext = css`
  right: var(--haze-space-4);
`;

const counter = css`
  min-width: var(--haze-space-12);
  padding-inline: var(--haze-space-2);
  text-align: center;
  font-family: var(--haze-font-sans);
  font-size: var(--haze-text-sm);
  color: var(--haze-color-text-secondary);
`;

const thumbnailStrip = css`
  bottom: var(--haze-space-4);
  max-width: 90%;
  display: flex;
  align-items: center;
  gap: var(--haze-space-2);
  padding: var(--haze-space-2);
  overflow-x: auto;
`;

const thumbnailButton = css`
  display: block;
  flex-shrink: 0;
  width: var(--haze-space-16);
  height: var(--haze-space-16);
  padding: 0;
  border: 2px solid transparent;
  border-radius: var(--haze-radius-md);
  background: var(--haze-color-bg-muted);
  overflow: hidden;
  cursor: pointer;
`;

const thumbnailActive = css`
  border-color: var(--haze-color-primary);
`;

const thumbnailImg = css`
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
`;

type DragState = {
  startX: number;
  startY: number;
  originX: number;
  originY: number;
};

export default function ImagePreview({
  src,
  alt,
  open: openControl,
  zoom = true,
  rotate = true,
  images,
  index: indexControl,
  showThumbnails = true,
  viewTransition = false,
}: ImagePreviewProps) {
  const [open, setOpen] = useControl(openControl, false);
  const [index, setIndex] = useControl(indexControl, 0);
  const strings = useStrings('image');
  const [scale, setScale] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);

  const galleryImages = images !== undefined && images.length > 0 ? images : null;
  const total = galleryImages?.length ?? 1;
  const galleryMode = total > 1;
  const activeIndex = Math.min(Math.max(index, 0), total - 1);
  const active: GalleryImage = galleryImages?.[activeIndex] ?? { src, alt };

  const internalRef = useRef<HTMLDialogElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const dragRef = useRef<DragState | null>(null);

  const resetTransform = () => {
    setScale(1);
    setRotation(0);
    setOffset({ x: 0, y: 0 });
  };

  const {setDialogRef, dialogProps} = useNativeDialogShell({
    open,
    setOpen,
    viewTransition,
    onClose: resetTransform,
    keepMounted: false,
    onShown: () => closeRef.current?.focus(),
  });

  const setPreviewRef = useMergedRefs(internalRef, setDialogRef);

  useEffect(() => {
    if (!open || !zoom) return;
    const el = internalRef.current;
    if (!el) return;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      setScale((prev) => clampScale(prev - Math.sign(event.deltaY) * SCALE_STEP));
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [open, zoom]);

  const panDrag = usePointerDrag<HTMLImageElement, { x: number; y: number }>(
    (event) => {
      if (dragRef.current === null && !zoom) return null;
      return { x: event.clientX, y: event.clientY };
    },
    (pointer) => {
      const drag = dragRef.current;
      if (drag === null) {
        dragRef.current = {
          startX: pointer.x,
          startY: pointer.y,
          originX: offset.x,
          originY: offset.y,
        };
        setDragging(true);
        return;
      }
      setOffset({
        x: drag.originX + pointer.x - drag.startX,
        y: drag.originY + pointer.y - drag.startY,
      });
    },
    () => {
      dragRef.current = null;
      setDragging(false);
    }
  );

  const cancelPan = (event: ReactPointerEvent<HTMLImageElement>) => {
    panDrag.onPointerCancel(event);
    dragRef.current = null;
    setDragging(false);
  };

  const goToImage = (next: number) => {
    setIndex(((next % total) + total) % total);
    resetTransform();
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDialogElement>) => {
    if (!galleryMode) return;
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      goToImage(activeIndex - 1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      goToImage(activeIndex + 1);
    }
  };

  return (
    <dialog
      data-slot="image-preview"
      ref={setPreviewRef}
      aria-label={active.alt}
      {...dialogProps}
      onKeyDown={handleKeyDown}
      x-class={[overlay]}
    >
      <img
        data-slot="img"
        x-class={[
          previewImg,
          zoom && (dragging ? imgPanning : imgPannable),
          !dragging && imgAnimated,
        ]}
        src={active.src}
        alt={active.alt}
        draggable={false}
        style={{
          transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale}) rotate(${rotation}deg)`,
        }}
        onPointerDown={panDrag.onPointerDown}
        onPointerMove={panDrag.onPointerMove}
        onPointerUp={panDrag.onPointerUp}
        onPointerCancel={cancelPan}
      />
      {galleryMode && (
        <button
          data-slot="prev-button"
          type="button"
          x-class={[quietIconButton, navButton, navPrev]}
          aria-label={strings.prevImage}
          onClick={() => goToImage(activeIndex - 1)}
        >
          <ChevronLeft aria-hidden="true" focusable="false" />
        </button>
      )}
      {galleryMode && (
        <button
          data-slot="next-button"
          type="button"
          x-class={[quietIconButton, navButton, navNext]}
          aria-label={strings.nextImage}
          onClick={() => goToImage(activeIndex + 1)}
        >
          <ChevronRight aria-hidden="true" focusable="false" />
        </button>
      )}
      <div data-slot="toolbar" x-class={[chromeStrip, toolbar]}>
        {zoom && (
          <>
            <button
              data-slot="zoom-in-button"
              type="button"
              x-class={[quietIconButton, toolButton]}
              aria-label={strings.zoomIn}
              disabled={scale >= SCALE_MAX}
              onClick={() => setScale(clampScale(scale + SCALE_STEP))}
            >
              <ZoomIn aria-hidden="true" focusable="false" />
            </button>
            <button
              data-slot="zoom-out-button"
              type="button"
              x-class={[quietIconButton, toolButton]}
              aria-label={strings.zoomOut}
              disabled={scale <= SCALE_MIN}
              onClick={() => setScale(clampScale(scale - SCALE_STEP))}
            >
              <ZoomOut aria-hidden="true" focusable="false" />
            </button>
            <button
              data-slot="reset-button"
              type="button"
              x-class={[quietIconButton, toolButton]}
              aria-label={strings.reset}
              onClick={resetTransform}
            >
              1:1
            </button>
          </>
        )}
        {rotate && (
          <button
            data-slot="rotate-button"
            type="button"
            x-class={[quietIconButton, toolButton]}
            aria-label={strings.rotate}
            onClick={() => setRotation((prev) => (prev + ROTATE_STEP) % 360)}
          >
            <RotateCw aria-hidden="true" focusable="false" />
          </button>
        )}
        {galleryMode && (
          <span data-slot="counter" x-class={[counter]}>
            {formatString(strings.counter, {
              current: activeIndex + 1,
              total,
            })}
          </span>
        )}
        <button
          ref={closeRef}
          data-slot="close"
          type="button"
          x-class={[quietIconButton, toolButton]}
          aria-label={strings.close}
          onClick={() => setOpen(false)}
        >
          <X aria-hidden="true" focusable="false" />
        </button>
      </div>
      {galleryImages !== null && total > 1 && showThumbnails && (
        <div data-slot="thumbnails" x-class={[chromeStrip, thumbnailStrip]}>
          {galleryImages.map((image, i) => (
            <button
              key={`${image.src}-${i}`}
              data-slot="thumbnail"
              type="button"
              x-class={[thumbnailButton, i === activeIndex && thumbnailActive, focusRingVisible]}
              aria-label={formatString(strings.thumbnail, {
                index: i + 1,
                total,
                alt: image.alt,
              })}
              aria-current={i === activeIndex ? 'true' : undefined}
              onClick={() => goToImage(i)}
            >
              <img
                src={image.src}
                alt=""
                x-class={[thumbnailImg]}
                draggable={false}
              />
            </button>
          ))}
        </div>
      )}
    </dialog>
  );
}

export type { ImagePreviewProps };
