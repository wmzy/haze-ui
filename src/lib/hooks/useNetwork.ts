import { useSyncExternalStore } from 'react';

type NetworkSnapshot = {
  online: boolean;
  effectiveType?: string;
  downlink?: number;
  rtt?: number;
  saveData?: boolean;
};

const DEFAULT_SNAPSHOT: NetworkSnapshot = { online: true };

type NetworkInformationLike = {
  effectiveType?: string;
  downlink?: number;
  rtt?: number;
  saveData?: boolean;
  addEventListener?: (event: string, listener: () => void) => void;
  removeEventListener?: (event: string, listener: () => void) => void;
};

type NavigatorWithConnection = Navigator & {
  connection?: NetworkInformationLike;
};

const getConnection = (): NetworkInformationLike | undefined =>
  (navigator as NavigatorWithConnection).connection;

const subscribeOnline = (onChange: () => void) => {
  if (typeof window === 'undefined' || typeof window.addEventListener !== 'function') {
    return () => undefined;
  }
  window.addEventListener('online', onChange);
  window.addEventListener('offline', onChange);

  const connection = getConnection();
  if (connection?.addEventListener) {
    connection.addEventListener('change', onChange);
    return () => {
      window.removeEventListener('online', onChange);
      window.removeEventListener('offline', onChange);
      connection.removeEventListener?.('change', onChange);
    };
  }
  return () => {
    window.removeEventListener('online', onChange);
    window.removeEventListener('offline', onChange);
  };
};

let cachedSnapshot: NetworkSnapshot = DEFAULT_SNAPSHOT;

const getSnapshot = (): NetworkSnapshot => {
  if (typeof navigator === 'undefined') return DEFAULT_SNAPSHOT;
  const conn = getConnection();
  const next: NetworkSnapshot = {
    online: navigator.onLine,
    ...(conn?.effectiveType !== undefined && { effectiveType: conn.effectiveType }),
    ...(conn?.downlink !== undefined && { downlink: conn.downlink }),
    ...(conn?.rtt !== undefined && { rtt: conn.rtt }),
    ...(conn?.saveData !== undefined && { saveData: conn.saveData }),
  };
  if (
    cachedSnapshot.online === next.online &&
    cachedSnapshot.effectiveType === next.effectiveType &&
    cachedSnapshot.downlink === next.downlink &&
    cachedSnapshot.rtt === next.rtt &&
    cachedSnapshot.saveData === next.saveData
  ) {
    return cachedSnapshot;
  }
  cachedSnapshot = next;
  return next;
};

const getServerSnapshot = () => DEFAULT_SNAPSHOT;

export function useNetwork(): NetworkSnapshot {
  return useSyncExternalStore(subscribeOnline, getSnapshot, getServerSnapshot);
}

export type { NetworkSnapshot };
