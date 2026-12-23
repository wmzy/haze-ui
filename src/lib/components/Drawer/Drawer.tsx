import type { ReactNode, Ref } from 'react';
import type { ControlOrValue } from 'react-use-control';
import type { NativeDialogHandle } from '../../utils/native-dialog';

import { css } from '@linaria/core';
import { Activity } from 'react';
import { useControl } from 'react-use-control';

import { useNativeDialogShell } from '../../utils/native-dialog';
import { dialogBackdrop } from '../../utils/dialog-skin';
import { focusRingVisible } from '../../utils/focus-ring';
import { mergeClassNames, useConfigDefaults } from '../ConfigProvider/useConfigDefaults';

type DrawerHandle = NativeDialogHandle;

type DrawerClassNames = {
  content?: string;
};

type DrawerProps = {
  open?: ControlOrValue<boolean>;
  placement?: 'left' | 'right' | 'top' | 'bottom';
  size?: 'sm' | 'md' | 'lg';
  onClose?: () => void;
  viewTransition?: boolean;
  className?: string;
  classNames?: DrawerClassNames;
  keepMounted?: boolean;
  children: ReactNode;
  ref?: Ref<DrawerHandle>;
};

const overlay = css`
  border: none;
  box-sizing: border-box;
  padding: 0;
  background: var(--haze-color-bg);
  color: var(--haze-color-text);
  font-family: var(--haze-font-sans);
  max-height: 100vh;
  max-width: 100vw;
  overflow: auto;
  opacity: 1;
  transform: translate(0, 0);
  transition:
    opacity var(--haze-duration-fast) var(--haze-ease),
    transform var(--haze-duration-fast) var(--haze-ease),
    display var(--haze-duration-fast) var(--haze-ease) allow-discrete,
    overlay var(--haze-duration-fast) var(--haze-ease) allow-discrete;

  &[open][data-state='open'] {
    animation: haze-drawer-in var(--haze-duration-normal) var(--haze-ease);
  }

  &[open][data-state='closed'] {
    opacity: 0;
    transform: translate(
      var(--haze-drawer-from-x, 0),
      var(--haze-drawer-from-y, 0)
    );
    animation: haze-drawer-out var(--haze-duration-fast) var(--haze-ease);
  }

  @starting-style {
    &[open][data-state='open'] {
      opacity: 0;
      transform: translate(
        var(--haze-drawer-from-x, 0),
        var(--haze-drawer-from-y, 0)
      );
    }
  }


  @keyframes haze-drawer-in {
    from {
      transform: translate(
        var(--haze-drawer-from-x, 0),
        var(--haze-drawer-from-y, 0)
      );
    }
  }

  @keyframes haze-drawer-out {
    to {
      transform: translate(
        var(--haze-drawer-from-x, 0),
        var(--haze-drawer-from-y, 0)
      );
    }
  }

  @media (forced-colors: active) {
    border: 1px solid CanvasText;

    &:focus-visible {
      outline-offset: -2px;
    }
  }
`;

const placements = {
  left: css`
    height: 100vh;
    width: var(--haze-drawer-width, 320px);
    min-width: var(--haze-drawer-min-width, 280px);
    max-width: 85vw;
    margin-left: 0;
    margin-right: auto;
    --haze-drawer-from-x: -100%;
    --haze-drawer-from-y: 0;
  `,
  right: css`
    height: 100vh;
    width: var(--haze-drawer-width, 320px);
    min-width: var(--haze-drawer-min-width, 280px);
    max-width: 85vw;
    margin-left: auto;
    margin-right: 0;
    --haze-drawer-from-x: 100%;
    --haze-drawer-from-y: 0;
  `,
  top: css`
    width: 100vw;
    height: var(--haze-drawer-height, 320px);
    margin-top: 0;
    margin-bottom: auto;
    --haze-drawer-from-x: 0;
    --haze-drawer-from-y: -100%;
  `,
  bottom: css`
    width: 100vw;
    height: var(--haze-drawer-height, 320px);
    margin-top: auto;
    margin-bottom: 0;
    --haze-drawer-from-x: 0;
    --haze-drawer-from-y: 100%;
  `,
} as const;

const sizes = {
  sm: css`
    --haze-drawer-width: 360px;
    --haze-drawer-height: 240px;
  `,
  md: css`
    --haze-drawer-width: 480px;
    --haze-drawer-height: 360px;
  `,
  lg: css`
    --haze-drawer-width: 640px;
    --haze-drawer-height: 480px;
  `,
} as const;

export default function Drawer({
  open: openControl,
  placement = 'right',
  size,
  onClose,
  viewTransition = false,
  keepMounted = false,
  className,
  classNames,
  children,
  ref,
}: DrawerProps) {
  const [open, setOpen] = useControl(openControl, false);
  const config = useConfigDefaults('Drawer');
  const resolvedClassNames = mergeClassNames(config, classNames);
  const {setDialogRef, dialogProps, dormant} = useNativeDialogShell({
    open,
    setOpen,
    viewTransition,
    onClose,
    keepMounted,
    ref,
  });

  return (
    <Activity mode={dormant ? 'hidden' : 'visible'} name='drawer'>
      <dialog
        ref={setDialogRef}
        data-slot='content'
        {...dialogProps}
        x-class={[overlay, focusRingVisible, dialogBackdrop, placements[placement], size !== undefined && sizes[size], className, resolvedClassNames?.content]}
      >
        {children}
      </dialog>
    </Activity>
  );
}

export type { DrawerClassNames, DrawerProps, DrawerHandle };
