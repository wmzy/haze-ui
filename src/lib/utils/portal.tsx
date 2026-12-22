import type { ReactNode } from 'react';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';


type PortalProps = {
  children: ReactNode;
  container?: HTMLElement | (() => HTMLElement);
  disabled?: boolean;
};

export function Portal({ children, container, disabled = false }: PortalProps) {
  const [target, setTarget] = useState<HTMLElement | null>(null);

  useEffect(() => {
    if (disabled) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTarget(typeof container === 'function' ? container() : (container ?? document.body));
  }, [container, disabled]);

  if (disabled) return <>{children}</>;
  if (target === null) return null;
  return createPortal(children, target);
}

export type { PortalProps };
