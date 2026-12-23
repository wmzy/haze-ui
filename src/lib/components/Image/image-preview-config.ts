export type ImagePreviewConfig = {
  zoom?: boolean;
  rotate?: boolean;
  viewTransition?: boolean;
};

type ResolvedImagePreview = {
  enabled: boolean;
  zoom: boolean;
  rotate: boolean;
  viewTransition: boolean;
};

export function resolveImagePreviewConfig(
  preview: boolean | ImagePreviewConfig
): ResolvedImagePreview {
  const enabled = preview !== false;
  const options = typeof preview === 'object' ? preview : {};
  return {
    enabled,
    zoom: enabled && options.zoom !== false,
    rotate: enabled && options.rotate !== false,
    viewTransition: enabled && options.viewTransition === true,
  };
}
