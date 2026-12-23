import { useMemo, useRef } from 'react';
import { css } from '@linaria/core';

import { proseContent } from '../../utils/prose-skin';

import { parseMarkdown, splitBlocks } from './markdown-blocks';

type MarkdownRendererProps = {
  content: string;
  className?: string;
};

const wrapper = css`
  font-family: var(--haze-font-sans);
  font-size: var(--haze-text-sm);
  line-height: var(--haze-leading-relaxed);
  color: var(--haze-color-text);
  word-break: break-word;

  & table {
    width: 100%;
    margin-bottom: var(--haze-space-3);
    border-collapse: collapse;
  }

  & th, & td {
    padding: var(--haze-space-2) var(--haze-space-3);
    border: 1px solid var(--haze-color-border);
    text-align: start;
  }

  & th {
    background: var(--haze-color-bg-muted);
    font-weight: var(--haze-weight-medium);
  }

  & img {
    max-width: 100%;
    border-radius: var(--haze-radius-md);
  }
`;

type BlockCache = { source: readonly string[]; parsed: string[] };

export default function MarkdownRenderer({ content, className }: MarkdownRendererProps) {
  const blocks = useMemo(() => splitBlocks(content), [content]);

  const cacheRef = useRef<BlockCache>({ source: [], parsed: [] });
  const html = useMemo(() => {
    const prev = cacheRef.current;
    // eslint-disable-next-line react-hooks/refs -- prev is a derived cache snapshot, not live ref state; the map only reads it for identity reuse.
    const parsed = blocks.map((block, i) =>
      prev.source[i] === block ? prev.parsed[i]! : parseMarkdown(block),
    );
    // eslint-disable-next-line react-hooks/refs -- cache write is idempotent for the same blocks identity and never drives rendering.
    cacheRef.current = { source: blocks, parsed };
    return parsed.join('\n');
  }, [blocks]);

  return (
    <div
      data-slot='markdown'
      x-class={[wrapper, proseContent, className]}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

export type { MarkdownRendererProps };
