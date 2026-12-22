import type { Dispatch, SetStateAction } from 'react';
import type { ControlOrValue } from 'react-use-control';

import { useEffect } from 'react';
import { useControl } from 'react-use-control';

type UseAnchorSpyOptions = {
  ids: readonly string[];
  getContainer?: () => HTMLElement | Window;
  offsetTop?: number;
  bounds?: number;
  activeId?: ControlOrValue<string>;
};

type UseAnchorSpyResult = {
  activeId: string;
  setActiveId: Dispatch<SetStateAction<string>>;
};

export function useAnchorSpy({
  ids,
  getContainer,
  offsetTop = 0,
  bounds = 5,
  activeId: activeIdControl,
}: UseAnchorSpyOptions): UseAnchorSpyResult {
  const [activeId, setActiveId] = useControl(
    activeIdControl,
    () => ids[0] ?? ''
  );

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const visible = new Set<string>();
    const container = getContainer?.() ?? window;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target.id);
          else visible.delete(entry.target.id);
        }
        const next = ids.find((id) => visible.has(id));
        if (next) setActiveId(next);
      },
      {
        root: container instanceof HTMLElement ? container : null,
        rootMargin: `${-offsetTop}px 0px 0px 0px`,
      }
    );
    for (const id of ids) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [ids, offsetTop, getContainer, setActiveId]);

  useEffect(() => {
    if (typeof IntersectionObserver !== 'undefined') return;
    const container = getContainer?.() ?? window;
    const scrollBox = container instanceof HTMLElement ? container : window;
    const containerTop =
      container instanceof HTMLElement
        ? container.getBoundingClientRect().top
        : 0;
    const onScroll = () => {
      let next: string | undefined;
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top - containerTop <= bounds) {
          next = id;
        }
      }
      if (next) setActiveId(next);
    };
    scrollBox.addEventListener('scroll', onScroll, { passive: true });
    return () => scrollBox.removeEventListener('scroll', onScroll);
  }, [ids, bounds, getContainer, setActiveId]);

  return { activeId, setActiveId };
}

export type { UseAnchorSpyOptions, UseAnchorSpyResult };
