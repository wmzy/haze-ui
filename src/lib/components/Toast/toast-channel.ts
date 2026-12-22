import type {ReactNode} from 'react';

import type {
  ToastAction,
  ToastDeferredCopyKey,
  ToastItem,
  ToastUpdateOptions,
  ToastVariant,
} from './ToastContext';

import {applyToastPatch, deferredToastCopy} from './ToastContext';

type ToastOptions = {
  variant?: ToastVariant;
  duration?: number;
  action?: ToastAction;
  title?: ReactNode;
};

type ToastVariantOptions = Omit<ToastOptions, 'variant'>;

type ToastPhaseContent<T> = ReactNode | ((data: T) => ReactNode);

type ToastPromiseOptions<T> = {
  loading?: ReactNode;
  success?: ToastPhaseContent<T>;
  error?: ToastPhaseContent<unknown>;
  duration?: number;
};

type ToastChannel = {
  onToast: (item: ToastItem) => void;
  onDismiss: (id?: number) => void;
  onUpdate: (id: number, patch: ToastUpdateOptions) => void;
};

const MAX_PENDING_TOASTS = 100;

const pendingToasts: ToastItem[] = [];

const channels = new Set<ToastChannel>();

let idCounter = 0;

export function nextToastId() {
  idCounter += 1;
  return idCounter;
}

function toast(content: ReactNode, options?: ToastOptions) {
  const item: ToastItem = {
    id: nextToastId(),
    content,
    variant: options?.variant ?? 'info',
    duration: options?.duration ?? 3000,
    ...(options?.action !== undefined && {action: options.action}),
    ...(options?.title !== undefined && {title: options.title}),
  };
  const [channel] = channels;
  if (channel) {
    channel.onToast(item);
  } else {
    if (pendingToasts.length >= MAX_PENDING_TOASTS) pendingToasts.shift();
    pendingToasts.push(item);
  }
  return item.id;
}

function dismiss(id?: number) {
  if (id === undefined) {
    pendingToasts.length = 0;
    const [channel] = channels;
    channel?.onDismiss(undefined);
    return;
  }
  const index = pendingToasts.findIndex((pending) => pending.id === id);
  if (index !== -1) {
    pendingToasts.splice(index, 1);
    return;
  }
  const [channel] = channels;
  channel?.onDismiss(id);
}

function update(id: number, patch: ToastUpdateOptions) {
  const queuedIndex = pendingToasts.findIndex((pending) => pending.id === id);
  if (queuedIndex !== -1) {
    pendingToasts[queuedIndex] = applyToastPatch(
      pendingToasts[queuedIndex]!,
      patch
    );
    return;
  }
  const [channel] = channels;
  channel?.onUpdate(id, patch);
}

function withVariant(variant: ToastVariant) {
  return (content: ReactNode, options?: ToastVariantOptions) =>
    toast(content, {...options, variant});
}

function loading(content: ReactNode, options?: ToastVariantOptions) {
  return toast(content, {
    ...options,
    variant: 'loading',
    duration: options?.duration ?? 0,
  });
}

function resolvePhaseContent<T>(
  content: ToastPhaseContent<T> | undefined,
  data: T,
  fallback: ToastDeferredCopyKey
): ReactNode {
  if (content === undefined) return deferredToastCopy(fallback);
  return typeof content === 'function' ? content(data) : content;
}

export function driveToastPromise<T>(
  showLoading: (content: ReactNode) => number,
  updateById: (id: number, patch: ToastUpdateOptions) => void,
  promise: Promise<T>,
  options?: ToastPromiseOptions<T>
): Promise<T> {
  const id = showLoading(options?.loading ?? deferredToastCopy('loading'));
  const settledDuration = options?.duration ?? 3000;
  promise.then(
    (data) => {
      updateById(id, {
        content: resolvePhaseContent(options?.success, data, 'success'),
        variant: 'success',
        duration: settledDuration,
      });
    },
    (error: unknown) => {
      updateById(id, {
        content: resolvePhaseContent(options?.error, error, 'error'),
        variant: 'danger',
        duration: settledDuration,
      });
    }
  );
  return promise;
}

function promise<T>(
  p: Promise<T>,
  options?: ToastPromiseOptions<T>
): Promise<T> {
  return driveToastPromise(loading, update, p, options);
}

toast.info = withVariant('info');
toast.success = withVariant('success');
toast.warning = withVariant('warning');
toast.danger = withVariant('danger');
toast.loading = loading;
toast.dismiss = dismiss;
toast.update = update;
toast.promise = promise;

export function subscribeToastChannel(channel: ToastChannel) {
  channels.add(channel);
  if (channels.size === 1 && pendingToasts.length > 0) {
    for (const item of pendingToasts.splice(0)) channel.onToast(item);
  }
  return () => {
    channels.delete(channel);
  };
}

export {toast};
export type {
  ToastAction,
  ToastDeferredCopyKey,
  ToastOptions,
  ToastPhaseContent,
  ToastPromiseOptions,
  ToastUpdateOptions,
  ToastVariant,
  ToastVariantOptions,
};
