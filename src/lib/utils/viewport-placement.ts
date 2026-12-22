type ViewportPlacementOptions = {
  throttle?: boolean;
};

export function addViewportPlacementListener(
  place: () => void,
  options?: ViewportPlacementOptions
): () => void {
  let raf = 0;
  const onViewportChange = () => {
    if (!options?.throttle) {
      place();
      return;
    }
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      place();
    });
  };
  window.addEventListener('scroll', onViewportChange, true);
  window.addEventListener('resize', onViewportChange);
  return () => {
    if (raf) cancelAnimationFrame(raf);
    window.removeEventListener('scroll', onViewportChange, true);
    window.removeEventListener('resize', onViewportChange);
  };
}
