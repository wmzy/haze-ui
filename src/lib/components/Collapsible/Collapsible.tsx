import type { ReactNode } from 'react';
import type { ControlOrValue } from 'react-use-control';

import { css } from '@linaria/core';
import { createContext, useContext } from 'react';
import { useControl } from 'react-use-control';

import { Presence } from '../../utils/presence';

import { contentInner, contentOuter } from './collapsible-styles';

type CollapsibleClassNames = {
  root?: string;
  trigger?: string;
  content?: string;
};

type CollapsibleContextValue = {
  open: boolean;
  toggle: () => void;
  classNames: CollapsibleClassNames | undefined;
};

const CollapsibleContext = createContext<CollapsibleContextValue | undefined>(undefined);

function useCollapsibleContext() {
  const ctx = useContext(CollapsibleContext);
  if (!ctx) throw new Error('Collapsible sub-components must be used within <Collapsible>');
  return ctx;
}

type CollapsibleProps = {
  open?: ControlOrValue<boolean>;
  defaultOpen?: boolean;
  classNames?: CollapsibleClassNames;
  children: ReactNode;
  className?: string;
};

const base = css`
  font-family: var(--haze-font-sans);
`;

export function Collapsible({
  open: openControl,
  defaultOpen = false,
  classNames,
  children,
  className,
}: CollapsibleProps) {
  const [open, setOpen] = useControl(openControl, defaultOpen);
  const toggle = () => setOpen((v) => !v);

  return (
    <CollapsibleContext.Provider value={{ open, toggle, classNames }}>
      <div data-slot='collapsible' x-class={[base, className, classNames?.root]}>
        {children}
      </div>
    </CollapsibleContext.Provider>
  );
}

type CollapsibleTriggerProps = {
  children: ReactNode;
  className?: string;
};

const triggerStyle = css`
  cursor: pointer;
  user-select: none;
`;

export function CollapsibleTrigger({ children, className }: CollapsibleTriggerProps) {
  const { toggle, classNames } = useCollapsibleContext();
  return (
    <button
      type="button"
      data-slot='trigger'
      x-class={[triggerStyle, className, classNames?.trigger]}
      onClick={toggle}
    >
      {children}
    </button>
  );
}

type CollapsibleContentProps = {
  children: ReactNode;
  className?: string;
};

export function CollapsibleContent({ children, className }: CollapsibleContentProps) {
  const { open, classNames } = useCollapsibleContext();
  return (
    <Presence present={open}>
      <div data-slot='content' x-class={[contentOuter, className, classNames?.content]}>
        <div x-class={contentInner}>{children}</div>
      </div>
    </Presence>
  );
}

export type { CollapsibleProps, CollapsibleTriggerProps, CollapsibleContentProps, CollapsibleClassNames };
