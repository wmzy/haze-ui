import { useControl } from 'react-use-control';
import { createRef } from 'react';

import { Button } from '../../src/lib/components/Button';
import { Dialog } from '../../src/lib/components/Dialog';
import type { DialogHandle } from '../../src/lib/components/Dialog';
import { Popover } from '../../src/lib/components/Popover';
import { Skeleton } from '../../src/lib/components/Skeleton';
import { Spinner } from '../../src/lib/components/Spinner';
import { Switch } from '../../src/lib/components/Switch';

import { mountPage } from './components/mount';

function DialogDemo() {
  const [, setDialogOpen, dialogControl] = useControl(undefined, false);
  return (
    <section id="dialog-demo">
      <button
        type="button"
        id="dialog-opener"
        onClick={() => setDialogOpen(true)}
      >
        Open dialog
      </button>
      <Dialog
        open={dialogControl}
        onClose={() => setDialogOpen(false)}
        title="Confirm action"
      >
        <p>Dialog body</p>
      </Dialog>
    </section>
  );
}

function ViewTransitionDialogDemo() {
  const ref = createRef<DialogHandle>();
  return (
    <section id="vt-dialog-demo">
      <button
        type="button"
        id="vt-dialog-opener"
        onClick={() => ref.current?.open()}
      >
        Open view-transition dialog
      </button>
      <Dialog
        ref={ref}
        viewTransition
        onClose={() => {
        }}
        title="View transition"
      >
        <p>View transition dialog body</p>
      </Dialog>
    </section>
  );
}

mountPage(
  <>
    <section id="button-demo">
      <Button variant="solid">Solid action</Button>
    </section>
    <section id="switch-demo">
      <Switch aria-label="Motion switch" />
    </section>
    <section id="popover-demo">
      <Popover content="Popover body">Open popover</Popover>
    </section>
    <section id="spinner-demo">
      <Spinner />
    </section>
    <section id="skeleton-demo">
      <Skeleton width={200} height={20} />
    </section>
    <DialogDemo />
    <ViewTransitionDialogDemo />
  </>
);
