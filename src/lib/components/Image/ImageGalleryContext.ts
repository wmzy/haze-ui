import { createContext, useContext } from 'react';


export type GalleryImage = {
  src: string;
  alt: string;
};

type ImageGalleryContextValue = {
  enabled: boolean;
  register: (image: GalleryImage) => number;
  unregister: (id: number) => void;
  activate: (id: number) => void;
};

const ImageGalleryContext = createContext<ImageGalleryContextValue | null>(
  null
);

export const ImageGalleryProvider = ImageGalleryContext.Provider;

export function useImageGallery() {
  return useContext(ImageGalleryContext);
}
