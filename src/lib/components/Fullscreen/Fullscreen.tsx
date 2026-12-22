import type { ReactElement, MouseEvent } from 'react';
import type { ControlOrValue } from 'react-use-control';
import type { FullscreenTarget } from '../../hooks/useFullscreen';

import { Children, cloneElement, useEffect, useRef } from 'react';
import { useControl } from 'react-use-control';

import { useFullscreen } from '../../hooks/useFullscreen';

type MouseEventEventHandler = (event: MouseEvent<HTMLElement>) => void;

type FullscreenProps = {
  fullscreen?: ControlOrValue<boolean>;
  onChange?: (fullscreen: boolean) => void;
  target?: FullscreenTarget;
  children: ReactElement<{
    onClick?: MouseEventEventHandler;
  }>;
};

export default function Fullscreen({
  fullscreen: fullscreenControl,
  onChange,
  target,
  children,
}: FullscreenProps) {
  const [fullscreen, setFullscreen] = useControl(fullscreenControl, false);
  const [isFullscreen, , handle] = useFullscreen(target);

  const prevDesiredRef = useRef<boolean | null>(null);
  useEffect(() => {
    if (prevDesiredRef.current === fullscreen) return;
    prevDesiredRef.current = fullscreen;
    if (fullscreen === isFullscreen) return;
    if (fullscreen) handle.enter();
    else handle.exit();
  }, [fullscreen, isFullscreen, handle]);

  const prevActualRef = useRef(false);
  useEffect(() => {
    if (prevActualRef.current === isFullscreen) return;
    prevActualRef.current = isFullscreen;
    setFullscreen(isFullscreen);
    onChange?.(isFullscreen);
  }, [isFullscreen, setFullscreen, onChange]);

  const trigger = Children.only(children) as ReactElement<{
    onClick?: MouseEventEventHandler;
    'data-slot'?: string;
  }>;

  return cloneElement(trigger, {
    onClick: (event: MouseEvent<HTMLElement>) => {
      trigger.props.onClick?.(event);
      setFullscreen((prev) => !prev);
    },
    'data-slot': trigger.props['data-slot'] ?? 'trigger',
  });
}

export type { FullscreenProps };
