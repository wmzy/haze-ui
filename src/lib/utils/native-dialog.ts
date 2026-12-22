import type {DialogHTMLAttributes, Dispatch, Ref, SetStateAction} from 'react';

import {useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState} from 'react';

import {useFocusScope} from './focus-scope';
import {whenExitSettles} from './presence';
import {useMergedRefs} from './refs';
import {useViewTransitionFlip} from './view-transition';

type NativeDialogShellProps = Pick<
  DialogHTMLAttributes<HTMLDialogElement>,
  'hidden' | 'inert' | 'onClose' | 'onCancel' | 'onClick'
> & {
  'data-state': 'open' | 'closed';
};

export type NativeDialogHandle = {
  open: () => void;
  close: () => void;
  focusTrigger: () => void;
};

type OverlayHandle = {
  open: () => void;
  close: () => void;
  focusTrigger: () => void;
};

export function useOverlayHandle({
  open,
  flipOpen,
  close,
  ref,
}: {
  open: boolean;
  flipOpen: (next: boolean) => void;
  close: () => void;
  ref?: Ref<OverlayHandle>;
}): void {
  const openerRef = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (!open) return;
    const active = document.activeElement;
    openerRef.current = active instanceof HTMLElement ? active : null;
  }, [open]);

  useImperativeHandle(
    ref,
    () => ({
      open: () => {
        flipOpen(true);
      },
      close,
      focusTrigger: () => {
        const target = openerRef.current;
        if (target?.isConnected) target.focus();
      },
    }),
    [flipOpen, close]
  );
}

export function useNativeDialogShell({
  open,
  setOpen,
  viewTransition,
  onClose,
  onShown,
  keepMounted,
  ref,
}: {
  open: boolean;
  setOpen: Dispatch<SetStateAction<boolean>>;
  viewTransition: boolean;
  onClose?: () => void;
  onShown?: () => void;
  keepMounted: boolean;
  ref?: Ref<NativeDialogHandle>;
}): {
  setDialogRef: (node: HTMLDialogElement | null) => void;
  dialogProps: NativeDialogShellProps;
} {
  const [panelDormant, setPanelDormant] = useState(!open);
  const [prevOpen, setPrevOpen] = useState(open);
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) setPanelDormant(false);
  }
  const flipOpen = useViewTransitionFlip(viewTransition, setOpen);
  const closeViaFlip = useCallback(() => flipOpen(false), [flipOpen]);
  useOverlayHandle({ open, flipOpen, close: closeViaFlip, ref });
  const internalRef = useRef<HTMLDialogElement | null>(null);
  const setScope = useFocusScope({enabled: open, trapped: false});

  const setDialogRef = useMergedRefs(internalRef, setScope);

  const onShownRef = useRef(onShown);
  useLayoutEffect(() => {
    onShownRef.current = onShown;
  });

  useEffect(() => {
    const el = internalRef.current;
    if (!el) return;
    if (open && !el.open) {
      el.showModal();
      onShownRef.current?.();
    } else if (!open && el.open) {
      const settle = whenExitSettles(el);
      const finish = () => {
        if (el.getAttribute('data-state') === 'closed') {
          el.close();
          setPanelDormant(true);
        }
      };
      if (settle) void settle.then(finish);
      else finish();
    }
  }, [open]);

  const dormant = keepMounted && panelDormant;

  return {
    setDialogRef,
    dialogProps: {
      'data-state': open ? 'open' : 'closed',
      hidden: dormant || undefined,
      inert: dormant || undefined,
      onClose: () => {
        setOpen(false);
        onClose?.();
      },
      onCancel: (e) => {
        e.preventDefault();
        flipOpen(false);
      },
      onClick: (e) => {
        if (e.target === internalRef.current) {
          flipOpen(false);
        }
      },
    },
  };
}
