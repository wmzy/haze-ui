import { useSyncExternalStore } from 'react';

export type OrientationSnapshot = {
  angle: number;
  type: OrientationType;
};

const SSR_SNAPSHOT: OrientationSnapshot = { angle: 0, type: 'portrait-primary' };

type ScreenWithOrientation = Screen & { orientation?: ScreenOrientation };

const getScreenOrientation = (): ScreenOrientation | undefined => {
  if (typeof globalThis === 'undefined') return undefined;
  const screen = globalThis.screen as ScreenWithOrientation | undefined;
  return screen?.orientation;
};

const subscribeOrientation = (onChange: () => void) => {
  const orientation = getScreenOrientation();
  if (!orientation) return () => undefined;
  if (typeof orientation.addEventListener !== 'function') return () => undefined;
  if (typeof orientation.removeEventListener !== 'function') return () => undefined;
  orientation.addEventListener('change', onChange);
  return () => {
    orientation.removeEventListener('change', onChange);
  };
};

let cachedSnapshot: OrientationSnapshot = SSR_SNAPSHOT;

const getSnapshot = (): OrientationSnapshot => {
  const orientation = getScreenOrientation();
  if (!orientation) return SSR_SNAPSHOT;
  const angle = typeof orientation.angle === 'number' ? orientation.angle : 0;
  const type: OrientationType = orientation.type;
  if (cachedSnapshot.angle === angle && cachedSnapshot.type === type) {
    return cachedSnapshot;
  }
  cachedSnapshot = { angle, type };
  return cachedSnapshot;
};

const getServerSnapshot = () => SSR_SNAPSHOT;

export function useOrientation(): OrientationSnapshot {
  return useSyncExternalStore(subscribeOrientation, getSnapshot, getServerSnapshot);
}
