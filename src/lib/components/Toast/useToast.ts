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
    const show: ShowToast = (content, options) =>
      addToast({
        content,
        variant: options?.variant ?? 'info',
        duration: options?.duration ?? configDuration ?? 3000,
        ...(options?.action !== undefined && {action: options.action}),
        ...(options?.title !== undefined && {title: options.title}),
      });
    show.info = (content, options) => show(content, {...options, variant: 'info'});
    show.success = (content, options) => show(content, {...options, variant: 'success'});
    show.warning = (content, options) => show(content, {...options, variant: 'warning'});
    show.danger = (content, options) => show(content, {...options, variant: 'danger'});
    show.loading = (content, options) =>
      addToast({
        content,
        variant: 'loading',
        duration: options?.duration ?? 0,
        ...(options?.action !== undefined && {action: options.action}),
        ...(options?.title !== undefined && {title: options.title}),
      });
    show.update = (id, patch) => updateToast(id, patch);
    show.promise = (promise, options) =>
      driveToastPromise(show.loading, updateToast, promise, options);
    return show;
  }, [addToast, updateToast, configDuration]);
}

export type {ShowToast};
