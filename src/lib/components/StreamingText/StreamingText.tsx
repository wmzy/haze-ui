import { memo, useState, useEffect, useRef } from 'react';
import { css } from '@linaria/core';

import { useStreamingAnnouncements } from '../../hooks/useStreamingAnnouncements';
import { srOnly } from '../../utils/sr-only';

type StreamingTextProps = {
  text: string;
  speed?: number;
  announceInterval?: number;
  onComplete?: () => void;
  showCursor?: boolean;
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
  className,
}: StreamingTextProps) {
  const [displayed, setDisplayed] = useState('');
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

  const [prevText, setPrevText] = useState(text);
  if (text !== prevText) {
    setPrevText(text);
    setDisplayed('');
  }

  const isDone = displayed.length >= text.length;

  useEffect(() => {
    if (isDone) {
      if (!doneRef.current) {
        doneRef.current = true;
        onComplete?.();
      }
      return;
    }
    doneRef.current = false;
    const timer = setTimeout(() => {
      appendStreamChar(chunksRef.current, text.charAt(displayed.length));
      setDisplayed(text.slice(0, displayed.length + 1));
    }, speed);
    return () => clearTimeout(timer);
  }, [isDone, displayed, text, speed, onComplete]);

  const announced = useStreamingAnnouncements({
    active: !isDone,
    getText: () => displayed,
    intervalMs: announceInterval,
    resetKey: text,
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
