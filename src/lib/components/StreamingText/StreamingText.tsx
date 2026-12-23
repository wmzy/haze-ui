import { memo, useState, useEffect, useEffectEvent, useRef } from 'react';
import { css } from '@linaria/core';

import { useStreamingAnnouncements } from '../../hooks/useStreamingAnnouncements';
import { srOnly } from '../../utils/sr-only';

type StreamingTextProps = {
  text: string;
  speed?: number;
  announceInterval?: number;
  onComplete?: () => void;
  showCursor?: boolean;
  /**
   * `replay` animates a fixed string from the beginning and restarts when
   * `text` changes. `live` treats `text` as an incremental model stream:
   * extensions keep the visible prefix and never restart the reveal.
   */
  mode?: 'replay' | 'live';
  /**
   * Optional live-stream lifecycle flag. While `true` the cursor stays
   * visible and `onComplete` waits; set it to `false` when the upstream
   * stream closes. In `live` mode with `speed <= 0`, text renders immediately.
   */
  streaming?: boolean;
  className?: string;
};

const wrapper = css`
  font-family: var(--haze-font-sans);
  font-size: var(--haze-text-sm);
  line-height: var(--haze-leading-relaxed);
  color: var(--haze-color-text);
  white-space: pre-wrap;
`;

const cursor = css`
  display: inline-block;
  width: 0.5em;
  height: 1em;
  background: var(--haze-color-primary);
  margin-inline-start: 1px;
  vertical-align: text-bottom;
  animation: blink 1s step-end infinite;

  @media (prefers-reduced-motion: reduce) {
    animation-duration: 0.01ms;
    animation-iteration-count: 1;
  }

  @keyframes blink {
    50% { opacity: 0; }
  }
`;

const CHUNK_MAX = 512;

type StreamChunks = { finalized: string[]; tail: string };

function appendStreamChar(state: StreamChunks, ch: string) {
  const tail = state.tail + ch;
  if (ch === '\n' || tail.length >= CHUNK_MAX) {
    state.finalized = [...state.finalized, tail];
    state.tail = '';
  } else {
    state.tail = tail;
  }
}

function rebuildChunks(displayed: string): StreamChunks {
  const state: StreamChunks = { finalized: [], tail: '' };
  for (const ch of displayed) appendStreamChar(state, ch);
  return state;
}

const TextChunk = memo(function TextChunk({ text }: { text: string }) {
  return <span>{text}</span>;
});

export default function StreamingText({
  text,
  speed = 20,
  announceInterval,
  onComplete,
  showCursor = true,
  mode = 'replay',
  streaming = false,
  className,
}: StreamingTextProps) {
  const immediateLive = mode === 'live' && speed <= 0;
  const [displayed, setDisplayed] = useState(() =>
    immediateLive ? text : ''
  );
  const [prevText, setPrevText] = useState(text);
  const [restartKey, setRestartKey] = useState(0);
  const doneRef = useRef(false);

  const chunksRef = useRef<StreamChunks>({ finalized: [], tail: '' });
  const covered =
    chunksRef.current.tail.length +
    chunksRef.current.finalized.reduce((sum, chunk) => sum + chunk.length, 0);
  if (covered !== displayed.length) {
    chunksRef.current = rebuildChunks(displayed);
  }
  const { finalized, tail } = chunksRef.current;
  const chunks = tail ? [...finalized, tail] : finalized;

  if (text !== prevText) {
    setPrevText(text);
    const grew = mode === 'live' && text.startsWith(prevText);
    if (immediateLive) {
      setDisplayed(text);
    } else if (!grew) {
      setDisplayed('');
      if (mode === 'live') setRestartKey((key) => key + 1);
    } else if (displayed.length > text.length) {
      setDisplayed(text);
    }
  }

  const isDone = displayed.length >= text.length && !streaming;

  const complete = useEffectEvent(() => {
    onComplete?.();
  });

  useEffect(() => {
    if (!isDone) {
      doneRef.current = false;
      return;
    }
    if (doneRef.current) return;
    doneRef.current = true;
    complete();
  }, [isDone]);

  const advance = useEffectEvent(() => {
    if (displayed.length >= text.length) return;
    appendStreamChar(chunksRef.current, text.charAt(displayed.length));
    setDisplayed(text.slice(0, displayed.length + 1));
  });

  useEffect(() => {
    if (isDone || immediateLive) return;
    const timer = setTimeout(() => {
      advance();
    }, speed);
    return () => clearTimeout(timer);
  }, [isDone, immediateLive, displayed, speed]);

  const announced = useStreamingAnnouncements({
    active: !isDone,
    getText: () => displayed,
    intervalMs: announceInterval,
    resetKey: mode === 'live' ? `live:${restartKey}` : text,
  });

  return (
    <span data-slot='streaming-text' x-class={[wrapper, className]}>
      <span data-slot='live-region' role='status' x-class={[srOnly]}>
        {announced}
      </span>
      <span
        data-slot='content'
        aria-busy={isDone ? undefined : true}
      >
        {chunks.map((chunk, i) => (
          <TextChunk key={i} text={chunk} />
        ))}
        {showCursor && !isDone && <span data-slot='caret' x-class={[cursor]} />}
      </span>
    </span>
  );
}

export type { StreamingTextProps };
