import type { ReactNode } from 'react';
import type { ControlOrValue } from 'react-use-control';

import type { ImagePreviewConfig } from './image-preview-config';

import { useCallback, useMemo, useRef, useState } from 'react';
import { useControl } from 'react-use-control';

import ImagePreview from './ImagePreview';
import {
  ImageGalleryProvider,
  type GalleryImage,
} from './ImageGalleryContext';
import { resolveImagePreviewConfig } from './image-preview-config';


type GalleryEntry = GalleryImage & { id: number };

type ImagePreviewGroupProps = {
  children: ReactNode;
  index?: ControlOrValue<number>;
  preview?: boolean | ImagePreviewConfig;
  showThumbnails?: boolean;
};

export default function ImagePreviewGroup({
  children,
  index: indexControl,
  preview = true,
  showThumbnails = true,
}: ImagePreviewGroupProps) {
  const {
    enabled: previewEnabled,
    zoom: zoomEnabled,
    rotate: rotateEnabled,
    viewTransition: viewTransitionEnabled,
  } = resolveImagePreviewConfig(preview);

  const [entries, setEntries] = useState<GalleryEntry[]>([]);
  const entriesRef = useRef<GalleryEntry[]>([]);
  const idRef = useRef(0);

  const [, setOpen, openCtrl] = useControl(undefined, false);
  const [, setIndex, indexCtrl] = useControl(indexControl, 0);

  const register = useCallback((image: GalleryImage) => {
    const id = ++idRef.current;
    entriesRef.current = [...entriesRef.current, { ...image, id }];
    setEntries(entriesRef.current);
    return id;
  }, []);

  const unregister = useCallback((id: number) => {
    entriesRef.current = entriesRef.current.filter(
      (entry) => entry.id !== id
    );
    setEntries(entriesRef.current);
  }, []);

  const activate = useCallback(
    (id: number) => {
      const position = entriesRef.current.findIndex(
        (entry) => entry.id === id
      );
      if (position < 0) return;
      setIndex(position);
      setOpen(true);
    },
    [setIndex, setOpen]
  );

  const contextValue = useMemo(
    () => ({ enabled: previewEnabled, register, unregister, activate }),
    [previewEnabled, register, unregister, activate]
  );

  const [first] = entries;

  return (
    <ImageGalleryProvider value={contextValue}>
      {children}
      {previewEnabled && first !== undefined && (
        <ImagePreview
          src={first.src}
          alt={first.alt}
          open={openCtrl}
          zoom={zoomEnabled}
          rotate={rotateEnabled}
          images={entries}
          index={indexCtrl}
          showThumbnails={showThumbnails}
          viewTransition={viewTransitionEnabled}
        />
      )}
    </ImageGalleryProvider>
  );
}

export type { ImagePreviewGroupProps };
