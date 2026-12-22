import { css } from '@linaria/core';

import { Combobox } from '../../../src/lib/components/Combobox';
import { Datepicker } from '../../../src/lib/components/Datepicker';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../../../src/lib/components/DropdownMenu';
import { Option, Select } from '../../../src/lib/components/Select';

import { mountPage } from './mount';

const heading = css`
  margin: 0 0 var(--haze-space-2);
  font-size: var(--haze-text-base);
  font-weight: var(--haze-weight-semibold);
  color: var(--haze-color-text-secondary);
`;

const stage = css`
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: var(--haze-space-3);
`;

const lowerSpacer = css`
  height: 64vh;
`;

const tallSpacer = css`
  height: 140vh;
`;

const tail = css`
  height: 112px;
`;

const row = css`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--haze-space-3);
`;

const fieldWidth = css`
  width: 220px;
`;

const FRUITS = [
  { value: 'apple', label: 'Apple' },
  { value: 'banana', label: 'Banana' },
  { value: 'cherry', label: 'Cherry' },
  { value: 'durian', label: 'Durian' },
  { value: 'elderberry', label: 'Elderberry' },
  { value: 'fig', label: 'Fig' },
];

const ENGINES = [
  { value: 'v8', label: 'V8' },
  { value: 'spidermonkey', label: 'SpiderMonkey' },
  { value: 'javascriptcore', label: 'JavaScriptCore' },
  { value: 'graaljs', label: 'GraalJS' },
  { value: 'hermes', label: 'Hermes' },
  { value: 'quickjs', label: 'QuickJS' },
];

function OverlayStage({ prefix }: { prefix: 'Lower' | 'Bottom' }) {
  return (
    <section data-stage={prefix.toLowerCase()} className={stage}>
      <h2 className={heading}>{prefix} band</h2>
      <div className={row}>
        <div className={fieldWidth}>
          <Select multiple aria-label={`${prefix} fruits`}>
            {FRUITS.map((fruit) => (
              <Option key={fruit.value} value={fruit.value}>
                {fruit.label}
              </Option>
            ))}
          </Select>
        </div>
        <Combobox
          options={ENGINES}
          placeholder={`${prefix} engine`}
          className={fieldWidth}
        />
      </div>
      <div className={row}>
        <Datepicker value='2026-09-01' placeholder={`${prefix} date`} />
        <DropdownMenu>
          <DropdownMenuTrigger>{prefix} actions</DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem>Open</DropdownMenuItem>
            <DropdownMenuItem>Duplicate</DropdownMenuItem>
            <DropdownMenuItem>Move…</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>Archive</DropdownMenuItem>
            <DropdownMenuItem disabled>Delete</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </section>
  );
}

mountPage(
  <>
    <div className={lowerSpacer} />
    <OverlayStage prefix='Lower' />
    <div className={tallSpacer} />
    <OverlayStage prefix='Bottom' />
    <div className={tail} />
  </>
);
