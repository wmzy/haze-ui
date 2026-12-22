import { useMemo } from 'react';

import { css } from '@linaria/core';
import { useControl } from 'react-use-control';

import {
  Button,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  useClipboard,
} from '@/lib';

import { resolveDemo } from './demo-sources';
import { highlightTsx } from './highlight';
import { buildStackblitzProject } from './stackblitz';

async function openInStackBlitz(name: string, source: string): Promise<void> {
  try {
    const { default: sdk } = await import('@stackblitz/sdk');
    sdk.openProject(buildStackblitzProject(name, source), { newWindow: true });
  } catch {
  }
}

const chevron = css`
  display: inline-block;
  color: var(--haze-color-text-muted);
  font-size: var(--haze-text-xs);
  transition: transform var(--haze-duration-fast) var(--haze-ease);
`;

const chevronOpen = css`
  transform: rotate(90deg);
`;

const wrapper = css`
  margin-top: var(--haze-space-8);
  border: 1px solid var(--haze-color-border);
  border-radius: var(--haze-radius-lg);
  background: var(--haze-color-bg-subtle);
`;

const header = css`
  display: flex;
  align-items: center;
  gap: var(--haze-space-2);
  padding: var(--haze-space-2) var(--haze-space-3);
`;

const trigger = css`
  display: flex;
  align-items: center;
  gap: var(--haze-space-2);
  flex: 1;
  min-width: 0;
  padding: 0;
  border: none;
  background: none;
  color: var(--haze-color-text);
  font-family: var(--haze-font-mono);
  font-size: var(--haze-text-sm);
  text-align: left;
`;

const fileNameStyle = css`
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const langTag = css`
  flex: none;
  padding: var(--haze-space-0) var(--haze-space-2);
  border: 1px solid var(--haze-color-border);
  border-radius: var(--haze-radius-sm);
  font-family: var(--haze-font-mono);
  font-size: var(--haze-text-xs);
  line-height: var(--haze-leading-tight);
  color: var(--haze-color-text-secondary);
`;

const codeStyle = css`
  margin: 0;
  border-top: 1px solid var(--haze-color-border);
  padding: var(--haze-space-3) var(--haze-space-4);
  font-family: var(--haze-font-mono);
  font-size: var(--haze-text-xs);
  line-height: var(--haze-leading-normal);
  color: var(--haze-color-text);
  white-space: pre;
  max-height: 60vh;
  overflow: auto;
`;

export default function DemoSource({ name }: { name: string }) {
  const [open, , openControl] = useControl(true);
  const { copied, copy } = useClipboard();
  const demo = resolveDemo(name);
  const highlighted = useMemo(
    () => (demo ? highlightTsx(demo.source) : null),
    [demo]
  );

  if (!demo || !highlighted) return null;

  return (
    <div className={wrapper} data-state={open ? 'open' : 'closed'}>
      <Collapsible open={openControl}>
        <div className={header}>
          <CollapsibleTrigger className={trigger}>
            <span x-class={[chevron, open && chevronOpen]} aria-hidden='true'>
              ▸
            </span>
            <span className={fileNameStyle}>demos/{demo.fileName}</span>
          </CollapsibleTrigger>
          <span className={langTag}>tsx</span>
          <Button
            size='sm'
            variant='outline'
            onClick={() => void openInStackBlitz(name, demo.source)}
          >
            Open in StackBlitz
          </Button>
          <Button
            size='sm'
            variant='outline'
            onClick={() => void copy(demo.source)}
          >
            {copied ? 'Copied' : 'Copy'}
          </Button>
        </div>
        <CollapsibleContent>
          <pre className={codeStyle}>
            <code>{highlighted}</code>
          </pre>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}
