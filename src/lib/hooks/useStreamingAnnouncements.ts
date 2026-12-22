import { useEffect, useRef, useState } from 'react';

import { useStrings } from '../components/LocaleProvider/useStrings';

const ANNOUNCE_INTERVAL_DEFAULT = 1200;

type UseStreamingAnnouncementsOptions = {
  active: boolean;
  getText: () => string;
  intervalMs?: number;
  resetKey?: string;
};

export function useStreamingAnnouncements({
  active,
  getText,
  intervalMs = ANNOUNCE_INTERVAL_DEFAULT,
  resetKey,
}: UseStreamingAnnouncementsOptions): string {
  const { generating: startCue } = useStrings('streamingText');
  const [announced, setAnnounced] = useState('');

  const [prevResetKey, setPrevResetKey] = useState(resetKey);
  if (resetKey !== prevResetKey) {
    setPrevResetKey(resetKey);
    setAnnounced('');
  }

  const getTextRef = useRef(getText);
  useEffect(() => {
    getTextRef.current = getText;
  });

  const fresh = announced === '';
  const prevActiveRef = useRef(false);
  useEffect(() => {
    const started = active && !prevActiveRef.current;
    prevActiveRef.current = active;
    if (active && (started || fresh)) setAnnounced(startCue);
  }, [active, fresh, startCue]);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (!active) return;
    const arm = () => {
      timerRef.current = setTimeout(() => {
        timerRef.current = null;
        arm();
        setAnnounced(getTextRef.current());
      }, intervalMs);
    };
    arm();
    return () => {
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [active, intervalMs]);

  const wasActiveRef = useRef(false);
  useEffect(() => {
    if (active) {
      wasActiveRef.current = true;
      return;
    }
    if (!wasActiveRef.current) return;
    wasActiveRef.current = false;
    setAnnounced(getTextRef.current());
  }, [active]);

  return announced;
}

export type { UseStreamingAnnouncementsOptions };
