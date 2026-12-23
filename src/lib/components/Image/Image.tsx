import type {
  ComponentPropsWithoutRef,
  CSSProperties,
  MouseEvent as ReactMouseEvent,
  ReactNode,
  SyntheticEvent,
} from 'react';

import type { ImagePreviewConfig } from './image-preview-config';

import { css } from '@linaria/core';
import { useEffect, useRef } from 'react';
import { useControl } from 'react-use-control';

import { useFailedSrc } from '../../utils/use-failed-src';

import ImagePreview from './ImagePreview';
import { useImageGallery } from './ImageGalleryContext';
import { resolveImagePreviewConfig } from './image-preview-config';

type ImageProps = {
  src: string;
  alt: string;
  fallback?: ReactNode;
  aspectRatio?: string;
  objectFit?: CSSProperties['objectFit'];
  preview?: boolean | ImagePreviewConfig;
} & Omit<ComponentPropsWithoutRef<'img'>, 'src' | 'alt'>;

const wrapper = css`
  display: block;
  overflow: hidden;
  position: relative;
`;

const imgStyle = css`
  display: block;
  width: 100%;
  height: 100%;
`;

const fallbackStyle = css`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  background: var(--haze-color-bg-muted);
  color: var(--haze-color-text-muted);
  font-family: var(--haze-font-sans);
  font-size: var(--haze-text-sm);
`;

const previewTrigger = css`
  cursor: zoom-in;
`;

export default function Image({
  src,
  alt,
  fallback,
  aspectRatio,
  objectFit = 'cover',
  preview = false,
  className,
  style,
  onClick,
  onError,
  ...rest
}: ImageProps) {
  const [error, markFailed] = useFailedSrc(src);
  const {
    enabled: previewEnabled,
    zoom: zoomEnabled,
    rotate: rotateEnabled,
    viewTransition: viewTransitionEnabled,
  } = resolveImagePreviewConfig(preview);
  const [, setPreviewOpen, previewOpenCtrl] = useControl(undefined, false);

  const gallery = useImageGallery();
  const inGallery = gallery !== null;
  const galleryDelegates = gallery?.enabled === true;
  const previewActive = previewEnabled && (!inGallery || galleryDelegates);
  const galleryIdRef = useRef<number | null>(null);

  useEffect(() => {
    if (gallery?.enabled !== true || !previewEnabled) return;
    const id = gallery.register({ src, alt });
    galleryIdRef.current = id;
    return () => {
      gallery.unregister(id);
      galleryIdRef.current = null;
    };
  }, [gallery, previewEnabled, src, alt]);

  const handleError = (event: SyntheticEvent<HTMLImageElement>) => {
    onError?.(event);
    markFailed();
  };

  const handleClick = (event: ReactMouseEvent<HTMLImageElement>) => {
    onClick?.(event);
    if (!previewActive) return;
    event.currentTarget.focus();
    if (galleryDelegates) {
      const id = galleryIdRef.current;
      if (id !== null) gallery.activate(id);
      return;
    }
    setPreviewOpen(true);
  };

  return (
    <>
      <span data-slot="image" x-class={[wrapper, className]} style={{ aspectRatio }}>
        {error && fallback ? (
          <span data-slot="error" x-class={[fallbackStyle]}>{fallback}</span>
        ) : (
          <img
            data-slot="img"
            x-class={[imgStyle, previewActive && previewTrigger]}
            tabIndex={previewActive ? -1 : undefined}
            {...rest}
            src={src}
            alt={alt}
            style={{ ...style, objectFit }}
            onError={handleError}
            onClick={handleClick}
          />
        )}
      </span>
      {previewEnabled && !inGallery && (
        <ImagePreview
          src={src}
          alt={alt}
          open={previewOpenCtrl}
          zoom={zoomEnabled}
          rotate={rotateEnabled}
          viewTransition={viewTransitionEnabled}
        />
      )}
    </>
  );
}

export type { ImageProps, ImagePreviewConfig };
