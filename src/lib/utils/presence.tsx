/* eslint-disable react-refresh/only-export-components --
   internal primitives module (exit-settle helper + render-less component),
   not a fast-refresh boundary; consumers re-render through their own files. */
import type { ReactElement, Ref } from 'react';

import { cloneElement, useEffect, useEffectEvent, useRef, useState } from 'react';



const settling = new WeakMap<HTMLElement, Promise<void>>();

function doubleRequestFrame(callback: () => void): void {
  if (typeof requestAnimationFrame === 'function') {
    requestAnimationFrame(() => requestAnimationFrame(callback));
    return;
  }
  setTimeout(callback, 32);
}

function longestDuration(value: string): number {
  let longest = 0;
  for (const entry of value.split(',')) {
    const trimmed = entry.trim();
    const parsed = Number.parseFloat(trimmed);
    if (Number.isNaN(parsed)) continue;
    const ms = trimmed.endsWith('ms') ? parsed : parsed * 1000;
    if (ms > longest) longest = ms;
  }
  return longest;
}

function settleExit(el: HTMLElement): Promise<void> {
  return new Promise((resolve) => {
    doubleRequestFrame(() => {
      const style = getComputedStyle(el);
      const animationMs =
        longestDuration(style.animationDuration) +
        longestDuration(style.animationDelay);
      const transitionMs =
        longestDuration(style.transitionDuration) +
        longestDuration(style.transitionDelay);
      const animating =
        (style.animationName !== 'none' && animationMs > 0) ||
        (style.transitionProperty !== 'none' && transitionMs > 0);
      if (!animating) {
        resolve();
        return;
      }
      const finish = () => {
        el.removeEventListener('animationend', onAnimationEnd);
        el.removeEventListener('transitionend', onTransitionEnd);
        window.clearTimeout(fallback);
        resolve();
      };
      const onAnimationEnd = (event: AnimationEvent) => {
        if (event.target === el) finish();
      };
      const onTransitionEnd = (event: TransitionEvent) => {
        if (event.target === el) finish();
      };
      el.addEventListener('animationend', onAnimationEnd);
      el.addEventListener('transitionend', onTransitionEnd);
      const fallback = window.setTimeout(
        finish,
        Math.max(animationMs, transitionMs)
      );
    });
  });
}

export function whenExitSettles(el: HTMLElement): Promise<void> | null {
  if (!el.isConnected) return null;
  const inFlight = settling.get(el);
  if (inFlight) return inFlight;
  const settle = settleExit(el);
  settling.set(el, settle);
  void settle.then(() => settling.delete(el));
  return settle;
}


type PresenceDataState = 'open' | 'closed';

type PresenceChildProps = {
  'data-state'?: string;
  hidden?: boolean;
  inert?: boolean;
  ref?: Ref<HTMLElement>;
};

export type PresenceProps = {
  present: boolean;
  children: ReactElement;
  onExited?: () => void;
  keepMounted?: boolean;
};

export function Presence({
  present,
  children,
  onExited,
  keepMounted = false,
}: PresenceProps) {
  const [mounted, setMounted] = useState(present || keepMounted);
  const [dataState, setDataState] = useState<PresenceDataState>(() =>
    present ? 'open' : 'closed'
  );
  const [dormant, setDormant] = useState(() => keepMounted && !present);
  const [prevPresent, setPrevPresent] = useState(present);
  const [prevKeepMounted, setPrevKeepMounted] = useState(keepMounted);
  const nodeRef = useRef<HTMLElement | null>(null);
  const notifyExited = useEffectEvent(() => {
    onExited?.();
  });

  if (present !== prevPresent) {
    setPrevPresent(present);
    if (present) {
      setMounted(true);
      setDataState('open');
      setDormant(false);
    } else {
      setDataState('closed');
    }
  }
  if (keepMounted !== prevKeepMounted) {
    setPrevKeepMounted(keepMounted);
    if (keepMounted) {
      setMounted(true);
    } else if (!present && dormant) {
      setDormant(false);
      setMounted(false);
    }
  }

  useEffect(() => {
    if (!mounted || dataState !== 'closed' || dormant) return;
    let active = true;
    const el = nodeRef.current;
    const settle = el ? whenExitSettles(el) : null;
    const finish = () => {
      if (!active) return;
      active = false;
      if (keepMounted) setDormant(true);
      else setMounted(false);
      notifyExited();
    };
    if (settle) void settle.then(finish);
    else finish();
    return () => {
      active = false;
    };
  }, [mounted, dataState, dormant, keepMounted]);

  if (!mounted) return null;

  /* eslint-disable react-hooks/refs, react-hooks/immutability --
     merging the consumer's ref requires a function ref injected via
     cloneElement plus a write into the consumer's ref object; both run at
     commit time (React invokes ref callbacks), never during render — the
     compiler analyzer cannot prove that and flags conservatively. */
  const child = children as ReactElement<PresenceChildProps>;
  const consumerRef = child.props.ref;
  return cloneElement(child, {
    ...(child.props['data-state'] === undefined
      ? {'data-state': dataState}
      : {}),
    ...(dormant && child.props.hidden === undefined ? {hidden: true} : {}),
    ...(dormant && child.props.inert === undefined ? {inert: true} : {}),
    ref: (node: HTMLElement | null) => {
      nodeRef.current = node;
      if (typeof consumerRef === 'function') consumerRef(node);
      else if (consumerRef)
        (consumerRef).current = node;
    },
  });
}
