import type { ReactNode } from 'react';

import type { ConfirmDialogProps } from './ConfirmDialog';

import { createElement } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';

import ConfirmDialog from './ConfirmDialog';

type ConfirmOptions = Omit<
  ConfirmDialogProps,
  'onClose' | 'onConfirm' | 'onCancel' | 'open' | 'children'
> & {
  children: ReactNode;
  onConfirm?: () => void;
  onCancel?: () => void;
};

function confirm(options: ConfirmOptions): Promise<boolean> {
  const { onConfirm, onCancel, children, ...rest } = options;

  if (typeof document === 'undefined') {
    return Promise.resolve(false);
  }

  return new Promise<boolean>((resolve) => {
    const host = document.createElement('div');
    host.setAttribute('data-haze-confirm-host', '');
    document.body.appendChild(host);
    const root = createRoot(host);
    let settled = false;

    const unmount = () => {
      queueMicrotask(() => {
        root.unmount();
        host.remove();
      });
    };

    const settle = (answer: boolean, cb?: () => void) => {
      if (settled) return;
      settled = true;
      cb?.();
      flushSync(() => {
        root.render(
          createElement(ConfirmDialog, {
            ...rest,
            children,
            open: false,
            onConfirm: () => undefined,
            onCancel: () => undefined,
            onClose: () => undefined,
          })
        );
      });
      unmount();
      resolve(answer);
    };

    flushSync(() => {
      root.render(
        createElement(ConfirmDialog, {
          ...rest,
          children,
          open: true,
          onConfirm: () => settle(true, onConfirm),
          onCancel: () => settle(false, onCancel),
          onClose: () => settle(false, onCancel),
        })
      );
    });
  });
}

export { confirm };
export type { ConfirmOptions };
