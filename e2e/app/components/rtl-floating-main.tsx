import { css } from '@linaria/core';

import Popover from '../../../src/lib/components/Popover/Popover';
import Tooltip from '../../../src/lib/components/Tooltip/Tooltip';

import { mountPage } from './mount';

const trigger = css`
  padding: 6px 12px;
`;

function App() {
  return (
    <>
      <div data-testid="case-bottom">
        <Popover
          open
          content="Start-aligned panel below the trigger — under RTL the start edge is the right edge."
        >
          <span className={trigger}>Popover trigger</span>
        </Popover>
      </div>
      <div
        data-testid="case-inline-start"
        style={{marginTop: 160, marginInline: 'auto', width: 'fit-content'}}
      >
        <Tooltip position="left" content="Inline-start bubble">
          <span className={trigger}>Tooltip trigger</span>
        </Tooltip>
      </div>
    </>
  );
}

mountPage(<App />);
