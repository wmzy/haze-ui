import { css } from '@linaria/core';
import { createRoot } from 'react-dom/client';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../../src/lib/components/DropdownMenu';
import { Popover } from '../../src/lib/components/Popover';
import { Tooltip } from '../../src/lib/components/Tooltip';
import { lightTheme } from '../../src/lib/tokens/colors';
import { motion } from '../../src/lib/tokens/motion';
import { spacing } from '../../src/lib/tokens/spacing';
import { typography } from '../../src/lib/tokens/typography';

const stage = css`
  position: relative;
  min-height: 160vh;
  margin: 0;
  background: #ffffff;
  color: var(--haze-color-text);
  font-family: var(--haze-font-sans);
`;

const corner = css`
  position: absolute;
`;

const cornerTopRight = css`
  top: 8px;
  right: 8px;
`;

const cornerBottom = css`
  top: calc(100vh - 56px);
  left: 8px;
`;

const edgeLeft = css`
  top: 45vh;
  left: 8px;
`;

const paddedCorner = css`
  top: 4px;
  left: 4px;
`;

const menuTrigger = css`
  padding: 6px 12px;
`;

function App() {
  return (
    <div
      className={`${stage} ${lightTheme} ${spacing} ${typography} ${motion}`}
    >
      <div id="padded-popover" className={`${corner} ${paddedCorner}`}>
        <Popover
          content="Padded popover body keeps a 16px margin from every viewport edge."
          collisionPadding={16}
        >
          Padded popover
        </Popover>
      </div>

      <div id="popover-tr-corner" className={`${corner} ${cornerTopRight}`}>
        <Popover content="Corner popover body would overflow the right viewport edge.">
          Corner popover
        </Popover>
      </div>

      <div id="menu-bottom" className={`${corner} ${cornerBottom}`}>
        <DropdownMenu>
          <DropdownMenuTrigger className={menuTrigger}>
            Bottom menu
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem>Alpha</DropdownMenuItem>
            <DropdownMenuItem>Bravo</DropdownMenuItem>
            <DropdownMenuItem>Charlie</DropdownMenuItem>
            <DropdownMenuItem>Delta</DropdownMenuItem>
            <DropdownMenuItem>Echo</DropdownMenuItem>
            <DropdownMenuItem>Foxtrot</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem disabled>Golf</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div id="tooltip-left-edge" className={`${corner} ${edgeLeft}`}>
        <Tooltip content="Left tip" position="left">
          Left-edge tooltip
        </Tooltip>
      </div>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
