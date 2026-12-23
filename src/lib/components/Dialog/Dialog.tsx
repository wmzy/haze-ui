import type { ReactNode, Ref } from 'react';
import type { ControlOrValue } from 'react-use-control';
import type { NativeDialogHandle } from '../../utils/native-dialog';

import { css } from '@linaria/core';
import { Activity, useId } from 'react';
import { useControl } from 'react-use-control';

import { useNativeDialogShell } from '../../utils/native-dialog';
import { dialogBackdrop, dialogPanelDeltas, dialogPanelMotion } from '../../utils/dialog-skin';
import { panelSurfaceLifted } from '../../utils/panel-skin';
import { mergeClassNames, useConfigDefaults } from '../ConfigProvider/useConfigDefaults';

type DialogHandle = NativeDialogHandle;

type DialogClassNames = {
  root?: string;
  header?: string;
};

type DialogProps = {
  open?: ControlOrValue<boolean>;
  onClose?: () => void;
  title?: ReactNode;
  viewTransition?: boolean;
  classNames?: DialogClassNames;
  keepMounted?: boolean;
  className?: string;
  children: ReactNode;
  ref?: Ref<DialogHandle>;
};

const titleText = css`
  margin: 0 0 var(--haze-dialog-title-gap, var(--haze-space-4));
  font-size: var(--haze-dialog-title-font-size, var(--haze-text-lg));
  font-weight: var(--haze-weight-semibold);
`;

export default function Dialog({
  open: openControl,
  onClose,
  title,
  viewTransition = false,
  classNames,
  keepMounted = false,
  className,
  children,
  ref,
}: DialogProps) {
  const [open, setOpen] = useControl(openControl, false);
  const config = useConfigDefaults('Dialog');
  const resolvedClassNames = mergeClassNames(config, classNames);
  const {setDialogRef, dialogProps, dormant} = useNativeDialogShell({
    open,
    setOpen,
    viewTransition,
    onClose,
    keepMounted,
    ref,
  });
  const titleId = `haze-dialog-title-${useId()}`;

  return (
    <Activity mode={dormant ? 'hidden' : 'visible'} name='dialog'>
      <dialog
        ref={setDialogRef}
        data-slot='content'
        {...dialogProps}
        aria-labelledby={title !== undefined ? titleId : undefined}
        x-class={[panelSurfaceLifted, dialogPanelDeltas, dialogPanelMotion, dialogBackdrop, className, resolvedClassNames?.root]}
      >
        {title !== undefined && (
          <h2 id={titleId} data-slot='title' x-class={[titleText, resolvedClassNames?.header]}>
            {title}
          </h2>
        )}
        {children}
      </dialog>
    </Activity>
  );
}

export type { DialogProps, DialogHandle, DialogClassNames };
