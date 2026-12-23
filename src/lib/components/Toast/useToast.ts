import type {ReactNode} from 'react';

import type {
  ToastOptions,
  ToastPromiseOptions,
  ToastUpdateOptions,
  ToastVariantOptions,
} from './toast-channel';

import {useMemo} from 'react';

import {useConfigDefaults} from '../ConfigProvider/useConfigDefaults';

import {useToastContext} from './ToastContext';
import {driveToastPromise} from './toast-channel';

type ShowToast = {
  (content: ReactNode, options?: ToastOptions): number;
  info: (content: ReactNode, options?: ToastVariantOptions) => number;
  success: (content: ReactNode, options?: ToastVariantOptions) => number;
  warning: (content: ReactNode, options?: ToastVariantOptions) => number;
  danger: (content: ReactNode, options?: ToastVariantOptions) => number;
  loading: (content: ReactNode, options?: ToastVariantOptions) => number;
  update: (id: number, patch: ToastUpdateOptions) => void;
  promise: <T>(
    promise: Promise<T>,
    options?: ToastPromiseOptions<T>
  ) => Promise<T>;
};

export default function useToast(): ShowToast {
  const {addToast, updateToast} = useToastContext();
  const {duration: configDuration} = useConfigDefaults('Toast');

  return useMemo(() => {
    const show = (content: ReactNode, options?: ToastOptions): number =>
      addToast({
        content,
        variant: options?.variant ?? 'info',
        duration: options?.duration ?? configDuration ?? 3000,
        ...(options?.action !== undefined && {action: options.action}),
        ...(options?.title !== undefined && {title: options.title}),
      });
    const variant = (kind: 'info' | 'success' | 'warning' | 'danger') =>
      (content: ReactNode, options?: ToastVariantOptions) =>
        show(content, {...options, variant: kind});
    const loading = (content: ReactNode, options?: ToastVariantOptions) =>
      addToast({
        content,
        variant: 'loading',
        duration: options?.duration ?? 0,
        ...(options?.action !== undefined && {action: options.action}),
        ...(options?.title !== undefined && {title: options.title}),
      });
    const showToast = Object.assign(show, {
      info: variant('info'),
      success: variant('success'),
      warning: variant('warning'),
      danger: variant('danger'),
      loading,
      update: (id: number, patch: ToastUpdateOptions) =>
        updateToast(id, patch),
      promise: <T,>(
        promise: Promise<T>,
        options?: ToastPromiseOptions<T>
      ) => driveToastPromise(loading, updateToast, promise, options),
    });
    return showToast;
  }, [addToast, updateToast, configDuration]);
}

export type {ShowToast};
