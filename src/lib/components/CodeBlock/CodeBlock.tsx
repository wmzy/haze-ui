import type { ReactNode } from 'react';

import { css } from '@linaria/core';
import { useEffect, useMemo, useState } from 'react';

type Highlighter = (code: string, language: string) => string | Promise<string>;

type CodeBlockProps = {
  children: ReactNode;
  language?: string;
  highlight?: Highlighter;
  className?: string;
};

const block = css`
  position: relative;
  background: var(--haze-color-bg-muted);
  border: 1px solid var(--haze-color-border);
  border-radius: var(--haze-radius-md);
  font-family: var(--haze-font-mono);
  font-size: var(--haze-text-sm);
  line-height: var(--haze-leading-relaxed);
  overflow-x: auto;
`;

const pre = css`
  margin: 0;
  padding: var(--haze-space-4);
`;

const lang = css`
  position: absolute;
  top: var(--haze-space-2);
  inset-inline-end: var(--haze-space-3);
  font-size: var(--haze-text-xs);
  color: var(--haze-color-text-muted);
  font-family: var(--haze-font-sans);
  text-transform: uppercase;
  user-select: none;
`;

type AsyncHighlight = { pending: Promise<string>; html: string | null };

export default function CodeBlock({ children, language, highlight, className }: CodeBlockProps) {
  const code = typeof children === 'string' ? children : undefined;

  const result = useMemo<string | Promise<string> | undefined>(() => {
    if (highlight === undefined || code === undefined) return undefined;
    try {
      return highlight(code, language ?? '');
    } catch {
      return undefined;
    }
  }, [highlight, code, language]);

  const pending = result instanceof Promise ? result : undefined;

  const [asyncState, setAsyncState] = useState<AsyncHighlight | null>(null);

  useEffect(() => {
    if (pending === undefined) return;
    let active = true;
    pending.then(
      (html) => {
        if (active) setAsyncState({ pending, html });
      },
      () => {
        if (active) setAsyncState({ pending, html: null });
      },
    );
    return () => {
      active = false;
    };
  }, [pending]);

  const highlighted =
    typeof result === 'string'
      ? result
      : asyncState !== null && asyncState.pending === pending
        ? asyncState.html
        : null;

  return (
    <div data-slot="code-block" x-class={[block, className]}>
      {language && <span data-slot="language-label" x-class={[lang]}>{language}</span>}
      <pre data-slot="code" x-class={[pre]}>
        {highlighted !== null ? (
          <code data-slot="code-text" dangerouslySetInnerHTML={{ __html: highlighted }} />
        ) : (
          <code data-slot="code-text">{children}</code>
        )}
      </pre>
    </div>
  );
}

export type { CodeBlockProps, Highlighter };
