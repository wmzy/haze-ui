import type { ReactNode } from 'react';

import type { ToastItem, ToastUpdateOptions } from './ToastContext';
import type { ToastClassNames } from './Toast';

import {css} from '@linaria/core';
import {useState, useCallback, useRef, useEffect} from 'react';

import {Presence} from '../../utils/presence';
import {useViewTransitionUpdate} from '../../utils/view-transition';
import {useConfigDefaults} from '../ConfigProvider/useConfigDefaults';
import {useStrings} from '../LocaleProvider';

import Toast from './Toast';
import {ToastProvider,applyToastPatch, deferredCopyKey} from './ToastContext';
import {nextToastId, subscribeToastChannel} from './toast-channel';

type ToastPlacement =
  | 'top-left'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-right';

/* eslint-disable react-refresh/only-export-components --
   toastPlacements is colocated with the component that renders it; this
   file is not a fast-refresh boundary for consumers. */

type ToastContainerProps = {
  children: ReactNode;
  maxCount?: number;
  placement?: ToastPlacement;
  /** Animate toast stack reflow through the View Transitions API. */
  viewTransition?: boolean;
  classNames?: ToastClassNames;
};

const containerBase = css`
  position: fixed;
  z-index: var(--haze-z-toast);
  display: flex;
  flex-direction: column;
  gap: var(--haze-space-2);
  pointer-events: none;
`;

export const toastPlacements = {
  'top-left': css`
    top: calc(var(--haze-space-4) + env(safe-area-inset-top));
    left: calc(var(--haze-space-4) + env(safe-area-inset-left));
  `,
  'top-right': css`
    top: calc(var(--haze-space-4) + env(safe-area-inset-top));
    right: calc(var(--haze-space-4) + env(safe-area-inset-right));
  `,
  'bottom-left': css`
    bottom: calc(var(--haze-space-4) + env(safe-area-inset-bottom));
    left: calc(var(--haze-space-4) + env(safe-area-inset-left));
  `,
  'bottom-right': css`
    bottom: calc(var(--haze-space-4) + env(safe-area-inset-bottom));
    right: calc(var(--haze-space-4) + env(safe-area-inset-right));
  `,
} as const;

export default function ToastContainer({
  children,
  maxCount: maxCountProp,
  placement: placementProp,
  viewTransition = false,
  classNames,
}: ToastContainerProps) {
  const config = useConfigDefaults('Toast');
  const placement = placementProp ?? config.placement ?? 'bottom-right';
  const maxCount = maxCountProp ?? config.maxCount;
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [exitingIds, setExitingIds] = useState<number[]>([]);
  const toastsRef = useRef<ToastItem[]>([]);
  useEffect(() => {
    toastsRef.current = toasts;
  }, [toasts]);

  const runViewTransition = useViewTransitionUpdate(viewTransition);

  const appendToast = useCallback(
    (item: ToastItem) => {
      runViewTransition(() => {
        setToasts((prev) => {
          const next = [...prev, item];
          if (maxCount === undefined || next.length <= maxCount) return next;
          return next.slice(next.length - maxCount);
        });
      });
    },
    [maxCount, runViewTransition]
  );

  const addToast = useCallback(
    (toast: Omit<ToastItem, 'id'>): number => {
      const id = nextToastId();
      appendToast({...toast, id});
      return id;
    },
    [appendToast]
  );

  const updateToast = useCallback((id: number, patch: ToastUpdateOptions) => {
    setToasts((prev) =>
      prev.map((t) => (t.id === id ? applyToastPatch(t, patch) : t))
    );
  }, []);

  const removeToast = useCallback((id: number) => {
    runViewTransition(() => {
      setExitingIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    });
  }, [runViewTransition]);

  const unmountToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
    setExitingIds((prev) => prev.filter((exitingId) => exitingId !== id));
  }, []);

  const dismissFromChannel = useCallback(
    (id?: number) => {
      if (id === undefined) {
        toastsRef.current.forEach((item) => removeToast(item.id));
        return;
      }
      removeToast(id);
    },
    [removeToast]
  );

  useEffect(
    () =>
      subscribeToastChannel({
        onToast: appendToast,
        onDismiss: dismissFromChannel,
        onUpdate: updateToast,
      }),
    [appendToast, dismissFromChannel, updateToast]
  );

  const strings = useStrings('toast');

  return (
    <ToastProvider value={{ toasts, addToast, removeToast, updateToast }}>
      {children}
      <div data-slot='toast-container' x-class={[containerBase, toastPlacements[placement], classNames?.viewport]}>
        {toasts.map((t) => {
          const deferredKey = deferredCopyKey(t.content);
          return (
            <Presence
              key={t.id}
              present={!exitingIds.includes(t.id)}
              onExited={() => unmountToast(t.id)}
            >
              <Toast
                variant={t.variant}
                duration={t.duration}
                action={t.action}
                title={t.title}
                onClose={() => removeToast(t.id)}
                style={
                  viewTransition
                    ? { viewTransitionName: `haze-toast-${t.id}` }
                    : undefined
                }
                classNames={classNames}
              >
                {deferredKey ? strings[deferredKey] : t.content}
              </Toast>
            </Presence>
          );
        })}
      </div>
    </ToastProvider>
  );
}

export type { ToastContainerProps, ToastPlacement };
