import type { ReactNode } from 'react';
import type { PlanStatus, QueueStatus, ToolCallStatus } from '@/lib';

import { useCallback, useMemo } from 'react';
import { css } from '@linaria/core';

import {
  ChatMessage,
  InlineCitation,
  Plan,
  PlanItem,
  Queue,
  QueueItem,
  StepTimeline,
  StepTimelineItem,
  StreamingText,
  ThinkingIndicator,
  ToolCallCard,
} from '@/lib';


export type ChatStatusLike = 'submitted' | 'streaming' | 'ready' | 'error';

export type UIPartLike = {
  type: string;
  text?: unknown;
  state?: unknown;
  toolCallId?: unknown;
  toolName?: unknown;
  args?: unknown;
  result?: unknown;
  isError?: unknown;
  input?: unknown;
  output?: unknown;
  states?: unknown;
  id?: unknown;
  source?: unknown;
  url?: unknown;
  title?: unknown;
  duration?: unknown;
  providerMetadata?: unknown;
  data?: unknown;
};

export type UIMessageLike = {
  id?: unknown;
  role?: unknown;
  parts?: unknown;
};

export type UseChatLike = {
  messages?: unknown;
  status?: unknown;
  error?: unknown;
  sendMessage?(this: void, message: unknown): unknown;
  append?(this: void, message: unknown): unknown;
  stop?(this: void): void;
};

export type RenderUIOptions = {
  onQueueRemove?: (partId: string, itemId: string) => void;
};


const asString = (value: unknown): string => (typeof value === 'string' ? value : '');

const asArray = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

function toDisplay(value: unknown): string | undefined {
  if (value === undefined || value === null || typeof value === 'function') {
    return undefined;
  }
  if (typeof value === 'string') return value;
  if (
    typeof value === 'number' ||
    typeof value === 'boolean' ||
    typeof value === 'bigint' ||
    typeof value === 'symbol'
  ) {
    return value.toString();
  }
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return '[unserializable]';
  }
}


type ToolCardView = {
  name: string;
  input?: string;
  output?: string;
  status: ToolCallStatus;
};

function toolCardView(
  part: UIPartLike,
  resultsByCallId: Map<string, UIPartLike>,
  callIds: Set<string>
): ToolCardView | null {
  if (part.type === 'tool-call') {
    const callId = asString(part.toolCallId);
    const result = callId ? resultsByCallId.get(callId) : undefined;
    return {
      name: asString(part.toolName) || 'tool',
      input: toDisplay(part.args),
      output: toDisplay(result?.result),
      status: result ? (result.isError === true ? 'error' : 'done') : 'running',
    };
  }
  if (part.type === 'tool-result') {
    const callId = asString(part.toolCallId);
    if (callId && callIds.has(callId)) return null;
    return {
      name: asString(part.toolName) || 'tool',
      output: toDisplay(part.result),
      status: part.isError === true ? 'error' : 'done',
    };
  }
  const states = asArray(part.states).filter((s): s is string => typeof s === 'string');
  const status: ToolCallStatus = states.includes('output-error')
    ? 'error'
    : states.includes('output-available')
      ? 'done'
      : states.length > 0
        ? 'running'
        : 'pending';
  return {
    name: part.type.slice('tool-'.length) || 'tool',
    input: toDisplay(part.input),
    output: toDisplay(part.output),
    status,
  };
}


type CitationView = { href: string; title: string; snippet?: string };

function citationView(part: UIPartLike): CitationView | null {
  if (part.type === 'source-url') {
    if (typeof part.url !== 'string' || !part.url) return null;
    return { href: part.url, title: asString(part.title) || part.url };
  }
  if (part.type !== 'source' || !isObject(part.source)) return null;
  const source = part.source;
  const url = typeof source.url === 'string' ? source.url : '';
  if (!url) return null;
  return {
    href: url,
    title: asString(source.title) || url,
    snippet: asString(source.snippet) || undefined,
  };
}

function reasoningTime(part: UIPartLike): string | undefined {
  const metadata = isObject(part.providerMetadata) ? part.providerMetadata : undefined;
  const nested = metadata
    ? Object.values(metadata).find(
        (value): value is Record<string, unknown> =>
          isObject(value) && typeof value.duration === 'number' && value.duration > 0
      )
    : undefined;
  const ms: unknown =
    typeof part.duration === 'number' && part.duration > 0
      ? part.duration
      : nested?.duration;
  if (typeof ms !== 'number' || !Number.isFinite(ms) || ms <= 0) return undefined;
  return ms < 1000 ? `${Math.round(ms)}ms` : `${Math.round(ms / 100) / 10}s`;
}

const normalizeStatus = (value: unknown): string =>
  asString(value).trim().toLowerCase().replace(/[\s-]+/g, '_');

type PlanItemView = { key: string; label: string; description?: string; status: PlanStatus };

const PLAN_STATUS: Record<string, PlanStatus> = {
  pending: 'pending',
  queued: 'pending',
  planned: 'pending',
  not_started: 'pending',
  active: 'active',
  in_progress: 'active',
  running: 'active',
  started: 'active',
  done: 'done',
  completed: 'done',
  complete: 'done',
  succeeded: 'done',
  error: 'error',
  failed: 'error',
  skipped: 'skipped',
  cancelled: 'skipped',
  canceled: 'skipped',
};

function planView(part: UIPartLike): { title: string; items: PlanItemView[] } | null {
  const data = isObject(part.data) ? part.data : {};
  const steps = asArray(data.steps).filter(isObject);
  if (steps.length === 0) return null;
  return {
    title: asString(data.title) || 'Plan',
    items: steps.map((step, index) => ({
      key: asString(step.id) || `step-${index}`,
      label:
        asString(step.label) ||
        asString(step.title) ||
        asString(step.name) ||
        `Step ${index + 1}`,
      description: asString(step.description) || undefined,
      status: PLAN_STATUS[normalizeStatus(step.status)] ?? 'pending',
    })),
  };
}

type QueueItemView = { id: string; title: string; description?: string; status: QueueStatus };

const QUEUE_STATUS: Record<string, QueueStatus> = {
  queued: 'queued',
  pending: 'queued',
  waiting: 'queued',
  planned: 'queued',
  sending: 'sending',
  active: 'sending',
  running: 'sending',
  in_progress: 'sending',
  failed: 'failed',
  error: 'failed',
};

function queueView(part: UIPartLike): { items: QueueItemView[] } | null {
  const data = isObject(part.data) ? part.data : {};
  const items = asArray(data.items).filter(isObject);
  if (items.length === 0) return null;
  return {
    items: items.map((item, index) => ({
      id: asString(item.id) || `item-${index}`,
      title:
        asString(item.title) ||
        asString(item.label) ||
        asString(item.name) ||
        `Item ${index + 1}`,
      description: asString(item.description) || undefined,
      status: QUEUE_STATUS[normalizeStatus(item.status)] ?? 'queued',
    })),
  };
}


const textBody = css`
  font-size: var(--haze-text-sm);
  line-height: var(--haze-leading-relaxed);
  white-space: pre-wrap;
`;

const reasoningBody = css`
  margin: 0;
  white-space: pre-wrap;
`;

const citationStrip = css`
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: var(--haze-space-1) var(--haze-space-2);
  margin-block-start: var(--haze-space-2);
`;

type PartRender = {
  key: string;
  live: boolean;
  partId: string;
  resultsByCallId: Map<string, UIPartLike>;
  callIds: Set<string>;
  onQueueRemove?: (partId: string, itemId: string) => void;
};

function renderPart(part: UIPartLike, opts: PartRender): ReactNode {
  const { key, live } = opts;

  if (part.type === 'text') {
    const text = asString(part.text);
    if (!text) return null;
    return live && part.state === 'streaming' ? (
      <StreamingText key={key} text={text} />
    ) : (
      <div key={key} className={textBody}>
        {text}
      </div>
    );
  }

  if (part.type === 'reasoning') {
    const text = asString(part.text);
    if (!text) {
      return live && part.state === 'streaming' ? <ThinkingIndicator key={key} /> : null;
    }
    return (
      <StepTimeline key={key}>
        <StepTimelineItem
          label='Thought process'
          status={part.state === 'streaming' ? 'running' : 'done'}
          time={reasoningTime(part)}
          collapsible
          content={<p className={reasoningBody}>{text}</p>}
        />
      </StepTimeline>
    );
  }

  if (part.type.startsWith('tool-')) {
    const view = toolCardView(part, opts.resultsByCallId, opts.callIds);
    if (!view) return null;
    return <ToolCallCard key={key} {...view} />;
  }

  if (part.type === 'data-plan') {
    const view = planView(part);
    if (!view) return null;
    return (
      <Plan key={key} title={view.title}>
        {view.items.map((item) => (
          <PlanItem
            key={item.key}
            label={item.label}
            description={item.description}
            status={item.status}
          />
        ))}
      </Plan>
    );
  }

  if (part.type === 'data-queue') {
    const view = queueView(part);
    if (!view) return null;
    const onQueueRemove = opts.onQueueRemove;
    return (
      <Queue key={key}>
        {view.items.map((item) => (
          <QueueItem
            key={item.id}
            title={item.title}
            description={item.description}
            status={item.status}
            {...(onQueueRemove
              ? {
                  onRemove: () => onQueueRemove(opts.partId, item.id),
                  removeLabel: `Remove ${item.title}`,
                }
              : {})}
          />
        ))}
      </Queue>
    );
  }

  return null;
}


export function renderUIMessages(chat: UseChatLike, options?: RenderUIOptions): ReactNode[] {
  const messages = asArray(chat.messages).filter(isObject) as UIMessageLike[];
  const status = chat.status;
  const live = status === 'submitted' || status === 'streaming';
  const nodes: ReactNode[] = [];

  messages.forEach((message, index) => {
    const isLast = index === messages.length - 1;
    const role = message.role === 'user' || message.role === 'system' ? message.role : 'assistant';
    const id = asString(message.id) || `msg-${index}`;
    const parts = asArray(message.parts).filter(isObject) as UIPartLike[];

    const resultsByCallId = new Map<string, UIPartLike>();
    const callIds = new Set<string>();
    for (const part of parts) {
      const callId = typeof part.toolCallId === 'string' ? part.toolCallId : '';
      if (!callId) continue;
      if (part.type === 'tool-result') resultsByCallId.set(callId, part);
      else if (part.type === 'tool-call') callIds.add(callId);
    }

    const body: ReactNode[] = [];
    const citations: ReactNode[] = [];
    parts.forEach((part, partIndex) => {
      const key = `${id}-part-${partIndex}`;

      const citation = citationView(part);
      if (citation) {
        citations.push(
          <InlineCitation
            key={key}
            index={citations.length + 1}
            href={citation.href}
            title={citation.title}
            snippet={citation.snippet}
          />
        );
        return;
      }

      const node = renderPart(part, {
        key,
        live: live && isLast,
        partId: asString(part.id) || key,
        resultsByCallId,
        callIds,
        onQueueRemove: options?.onQueueRemove,
      });
      if (node !== null) body.push(node);
    });

    if (citations.length > 0) {
      body.push(
        <div key={`${id}-citations`} className={citationStrip}>
          {citations}
        </div>
      );
    }

    const userStatus =
      role === 'user' && isLast && status === 'submitted'
        ? ('sending' as const)
        : role === 'user'
          ? ('sent' as const)
          : undefined;

    nodes.push(
      <ChatMessage key={id} role={role} status={userStatus}>
        {body.length > 0 ? body : <ThinkingIndicator />}
      </ChatMessage>
    );
  });

  const last = messages[messages.length - 1];
  if (status === 'submitted' && last?.role !== 'assistant') {
    nodes.push(<ThinkingIndicator key='haze-waiting' />);
  }

  if (status === 'error') {
    const error = chat.error;
    const message =
      error instanceof Error ? error.message : asString(error) || 'Something went wrong.';
    nodes.push(
      <ChatMessage key='haze-error' role='system'>
        {message}
      </ChatMessage>
    );
  }

  return nodes;
}


export function useHazeChat(
  chat: UseChatLike,
  options?: RenderUIOptions
): {
  messages: ReactNode[];
  busy: boolean;
  error: boolean;
  send: (text: string) => void;
  stop: () => void;
} {
  const { messages, status, error } = chat;
  const onQueueRemove = options?.onQueueRemove;
  const rendered = useMemo(
    () => renderUIMessages({ messages, status, error }, { onQueueRemove }),
    [messages, status, error, onQueueRemove]
  );

  const { sendMessage, append, stop: stopChat } = chat;
  const send = useCallback(
    (text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      if (sendMessage) sendMessage({ text: trimmed });
      else append?.({ role: 'user', content: trimmed });
    },
    [sendMessage, append]
  );

  const stop = useCallback(() => stopChat?.(), [stopChat]);

  return {
    messages: rendered,
    busy: status === 'submitted' || status === 'streaming',
    error: status === 'error',
    send,
    stop,
  };
}
