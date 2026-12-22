import { css } from '@linaria/core';
import { useControl } from 'react-use-control';

import BottomSheet from '../../../src/lib/components/BottomSheet/BottomSheet';
import Dialog from '../../../src/lib/components/Dialog/Dialog';
import Drawer from '../../../src/lib/components/Drawer/Drawer';
import Popover from '../../../src/lib/components/Popover/Popover';

import { mountPage } from './mount';

const opener = css`
  padding: 6px 16px;
`;

const popoverTrigger = css`
  padding: 6px 12px;
`;

function App() {
  const [, setSheetOpen, sheetControl] = useControl(undefined, false);
  const [, setDrawerOpen, drawerControl] = useControl(undefined, false);
  const [, setDialogOpen, dialogControl] = useControl(undefined, false);
  const [sheetCloses, setSheetCloses] = useControl(undefined, 0);

  return (
    <>
      <button
        type='button'
        id='sheet-opener'
        className={opener}
        onClick={() => setSheetOpen(true)}
      >
        Open sheet
      </button>
      <button
        type='button'
        id='drawer-opener'
        className={opener}
        onClick={() => setDrawerOpen(true)}
      >
        Open drawer
      </button>
      <button
        type='button'
        id='dialog-opener'
        className={opener}
        onClick={() => setDialogOpen(true)}
      >
        Open dialog
      </button>
      <div>
        <Popover content='Popover body'>
          <span id='popover-trigger' className={popoverTrigger}>
            Popover trigger
          </span>
        </Popover>
      </div>
      <p id='sheet-close-count'>{sheetCloses}</p>

      <BottomSheet
        id='mobile-sheet'
        open={sheetControl}
        swipeToDismiss
        onClose={() => {
          setSheetOpen(false);
          setSheetCloses((n) => n + 1);
        }}
      >
        <h2>Sheet title</h2>
        <p>
          Sheet body with enough height that the dismiss threshold stays at
          the 88px floor instead of height/4 — the drag distances in the
          spec stay deterministic.
        </p>
        <p>
          Second paragraph. Third line of filler. Fourth line of filler.
          Fifth line of filler. Sixth line of filler. Seventh line of
          filler. Eighth line of filler. Ninth line of filler.
        </p>
        <p>
          Third paragraph. Tenth line of filler. Eleventh line of filler.
          Twelfth line of filler. Thirteenth line of filler. Fourteenth
          line. Fifteenth line. Sixteenth line. Seventeenth line.
        </p>
      </BottomSheet>

      <Drawer
        open={drawerControl}
        placement='right'
        onClose={() => setDrawerOpen(false)}
      >
        <h2>Drawer heading</h2>
        <p>Drawer body</p>
      </Drawer>

      <Dialog
        open={dialogControl}
        onClose={() => setDialogOpen(false)}
        title='Confirm action'
      >
        <p>Dialog body</p>
      </Dialog>
    </>
  );
}

mountPage(<App />);
