import type {ReactNode} from 'react';

import {createContext, useContext} from 'react';

type ToastVariant = 'info' | 'success' | 'warning' | 'danger' | 'loading';

type ToastAction = {
  label: ReactNode;
  onClick: () => void;
  close?: boolean;
};

type ToastItem = {
  id: number;
  variant: ToastVariant;
  content: ReactNode;
  duration: number;
  action?: ToastAction;
  title?: ReactNode;
};

type ToastUpdateOptions = {
  content?: ReactNode;
  variant?: ToastVariant;
  duration?: number;
  action?: ToastAction;
  title?: ReactNode;
};

type ToastDeferredCopyKey = 'loading' | 'success' | 'error';

type ToastDeferredCopy = {
  readonly deferredCopy: ToastDeferredCopyKey;
};

function deferredToastCopy(key: ToastDeferredCopyKey): ReactNode {
  return {deferredCopy: key} as unknown as ReactNode;
}

function isDeferredCopyKey(value: unknown): value is ToastDeferredCopyKey {
  return value === 'loading' || value === 'success' || value === 'error';
}

function deferredCopyKey(node: ReactNode): ToastDeferredCopyKey | null {
  if (typeof node !== 'object' || node === null || !('deferredCopy' in node)) {
    return null;
  }
  const key = (node as ToastDeferredCopy).deferredCopy;
  return isDeferredCopyKey(key) ? key : null;
}

function applyToastPatch(item: ToastItem, patch: ToastUpdateOptions): ToastItem {
  return {
    ...item,
    ...(patch.content !== undefined && {content: patch.content}),
    ...(patch.variant !== undefined && {variant: patch.variant}),
    ...(patch.duration !== undefined && {duration: patch.duration}),
    ...(patch.action !== undefined && {action: patch.action}),
    ...(patch.title !== undefined && {title: patch.title}),
  };
}

type ToastContextValue = {
  toasts: ToastItem[];
  addToast: (toast: Omit<ToastItem, 'id'>) => number;
  removeToast: (id: number) => void;
  updateToast: (id: number, patch: ToastUpdateOptions) => void;
};

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

export const ToastProvider = ToastContext.Provider;

export function useToastContext() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within <ToastContainer>');
  return ctx;
}

export {
  applyToastPatch,
  deferredCopyKey,
  deferredToastCopy,
};
export type {
  ToastAction,
  ToastDeferredCopy,
  ToastDeferredCopyKey,
  ToastItem,
  ToastContextValue,
  ToastUpdateOptions,
  ToastVariant,
};
