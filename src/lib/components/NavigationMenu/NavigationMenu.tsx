import type {ComponentPropsWithoutRef, ReactNode, Ref} from 'react';
import type {ControlOrValue} from 'react-use-control';
import type {NavigationMenuClassNames} from './NavigationMenuContext';

import {css} from '@linaria/core';
import {useCallback, useId, useMemo} from 'react';
import {isControl, useControl, useThru, watch} from 'react-use-control';

import {useHoverIntent} from '../../utils/use-hover-intent';

import {NavigationMenuProvider} from './NavigationMenuContext';

type NavigationMenuProps = {
  activeValue?: ControlOrValue<string | null>;
  onActiveValueChange?: (value: string | null) => void;
  intentDelay?: number;
  graceDelay?: number;
  stretchToTrigger?: boolean;
  classNames?: NavigationMenuClassNames;
  className?: string;
  ref?: Ref<HTMLElement>;
  children?: ReactNode;
} & Omit<ComponentPropsWithoutRef<'nav'>, 'className' | 'children' | 'ref'>;

const DEFAULT_INTENT_DELAY = 100;
const DEFAULT_GRACE_DELAY = 300;

const base = css`
  font-family: var(--haze-font-sans);
  font-size: var(--haze-text-sm);
`;

export default function NavigationMenu({
  activeValue: activeValueControl,
  onActiveValueChange,
  intentDelay = DEFAULT_INTENT_DELAY,
  graceDelay = DEFAULT_GRACE_DELAY,
  stretchToTrigger = false,
  classNames,
  className,
  ref,
  children,
  ...rest
}: NavigationMenuProps) {
  const controlled = isControl(activeValueControl);
  const [activeValue, setActiveValue] = useControl<string | null>(
    useThru(
      controlled ? activeValueControl : undefined,
      watch((next) => onActiveValueChange?.(next))
    ),
    controlled ? null : (activeValueControl ?? null)
  );

  const idSeed = useId().replace(/[^a-zA-Z0-9]/g, '');
  const contentId = useCallback(
    (value: string) =>
      `haze-nav-menu-${idSeed}-content-${value.replace(/[^a-zA-Z0-9_-]/g, '-')}`,
    [idSeed]
  );
  const triggerId = useCallback(
    (value: string) =>
      `haze-nav-menu-${idSeed}-trigger-${value.replace(/[^a-zA-Z0-9_-]/g, '-')}`,
    [idSeed]
  );

  const intent = useHoverIntent<string>({
    openDelay: intentDelay,
    closeDelay: graceDelay,
    isOpen: () => activeValue !== null,
    onOpen: (value) => setActiveValue(value),
    onClose: () => setActiveValue(null),
  });

  const hoverTrigger = useCallback(
    (value: string) => {
      if (activeValue !== null && activeValue !== value) {
        intent.cancel();
        setActiveValue(value);
        return;
      }
      intent.scheduleOpen(value);
    },
    [activeValue, intent, setActiveValue]
  );

  const contextValue = useMemo(
    () => ({
      activeValue,
      setActiveValue,
      hoverTrigger,
      scheduleClose: intent.scheduleClose,
      cancelHoverTimers: intent.cancel,
      contentId,
      triggerId,
      classNames,
      stretchToTrigger,
    }),
    [
      activeValue,
      setActiveValue,
      hoverTrigger,
      intent,
      contentId,
      triggerId,
      classNames,
      stretchToTrigger,
    ]
  );

  return (
    <NavigationMenuProvider value={contextValue}>
      <nav
        data-slot='navigation-menu'
        ref={ref}
        x-class={[base, classNames?.root, className]}
        {...rest}
      >
        {children}
      </nav>
    </NavigationMenuProvider>
  );
}

export type {NavigationMenuProps};
