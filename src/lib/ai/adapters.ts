import type {
  HazeAiApprovalStatus,
  HazeAiDataPart,
  HazeAiFilePart,
  HazeAiMessage,
  HazeAiMessageView,
  HazeAiPart,
  HazeAiRole,
  HazeAiToolStatus,
} from './types';

type AiSdkLikeToolState =
  | 'input-streaming'
  | 'input-available'
  | 'approval-requested'
  | 'approval-responded'
  | 'output-available'
  | 'output-error'
  | 'output-denied'
  | (string & {});

type AiSdkLikePart =
  | { type: 'text'; text: string }
  | { type: 'reasoning'; text: string }
  | {
      type: `tool-${string}`;
      toolCallId?: string;
      state?: AiSdkLikeToolState;
      input?: unknown;
      output?: unknown;
      errorText?: string;
      approval?: { id?: string; approved?: boolean; reason?: string };
    }
  | {
      type: 'dynamic-tool';
      toolName?: string;
      toolCallId?: string;
      state?: AiSdkLikeToolState;
      input?: unknown;
      output?: unknown;
      errorText?: string;
      approval?: { id?: string; approved?: boolean; reason?: string };
    }
  | { type: 'source-url'; sourceId?: string; url: string; title?: string }
  | { type: 'source-document'; sourceId?: string; title?: string; mediaType?: string }
  | { type: 'file'; mediaType?: string; filename?: string; url?: string; data?: string }
  | { type: 'step-start' }
  | { type: string; [key: string]: unknown };

export type AiSdkLikeMessage = {
  id: string;
  role: string;
  metadata?: Record<string, unknown>;
  parts: readonly AiSdkLikePart[];
};

/** Structural subset of CopilotKit v1/v2 runtime message shapes. */
export type CopilotKitLikeToolCall = {
  id?: string;
  type?: string;
  name?: string;
  arguments?: string | Record<string, unknown>;
  function?: {
    name?: string;
    arguments?: string | Record<string, unknown>;
  };
  output?: unknown;
  status?: string;
};

export type CopilotKitLikeContentPart =
  | string
  | {
      type?: string;
      text?: string;
      url?: string;
      mediaType?: string;
      filename?: string;
    };

export type CopilotKitLikeMessage = {
  id: string;
  role: string;
  content?: string | null | readonly CopilotKitLikeContentPart[];
  name?: string;
  toolCalls?: readonly CopilotKitLikeToolCall[];
  toolCallId?: string;
  metadata?: Record<string, unknown>;
};

function mapAiSdkRole(role: string): HazeAiRole {
  if (role === 'system' || role === 'user' || role === 'tool') return role;
  return 'assistant';
}

function mapToolState(state: AiSdkLikeToolState | undefined): HazeAiToolStatus {
  if (state === 'input-streaming') return 'streaming';
  if (state === 'output-available' || state === 'approval-responded') return 'complete';
  if (state === 'output-error') return 'error';
  if (state === 'output-denied') return 'denied';
  return 'pending';
}

function mapApprovalStatus(
  approval: { approved?: boolean } | undefined
): HazeAiApprovalStatus {
  if (approval?.approved === true) return 'approved';
  if (approval?.approved === false) return 'denied';
  return 'pending';
}

export function fromAiSdkMessage(message: AiSdkLikeMessage): HazeAiMessage {
  const parts: HazeAiPart[] = [];

  for (const part of message.parts) {
    if (part.type === 'text' && typeof part.text === 'string') {
      parts.push({ type: 'text', text: part.text });
      continue;
    }
    if (part.type === 'reasoning' && typeof part.text === 'string') {
      parts.push({ type: 'reasoning', text: part.text });
      continue;
    }
    if (part.type === 'step-start') continue;

    if (
      part.type === 'dynamic-tool' ||
      (typeof part.type === 'string' && part.type.startsWith('tool-'))
    ) {
      const toolSource = part as Extract<
        AiSdkLikePart,
        { type: `tool-${string}` } | { type: 'dynamic-tool' }
      >;
      const name =
        toolSource.type === 'dynamic-tool'
          ? (toolSource.toolName ?? 'tool')
          : toolSource.type.slice('tool-'.length);
      const id = toolSource.toolCallId ?? `${message.id}:${name}`;
      const status = mapToolState(toolSource.state);
      const error =
        toolSource.state === 'output-error'
          ? toolSource.errorText
          : undefined;
      parts.push({
        type: 'tool',
        id,
        name,
        status,
        input: toolSource.input,
        output: toolSource.output,
        error,
      });
      if (toolSource.approval !== undefined) {
        parts.push({
          type: 'approval',
          id: toolSource.approval.id ?? id,
          status: mapApprovalStatus(toolSource.approval),
          reason: toolSource.approval.reason,
        });
      }
      continue;
    }

    if (part.type === 'source-url') {
      const source = part as { sourceId?: string; url: string; title?: string };
      parts.push({
        type: 'citation',
        sourceId: source.sourceId,
        url: source.url,
        title: source.title,
      });
      continue;
    }
    if (part.type === 'source-document') {
      const source = part as { sourceId?: string; title?: string };
      parts.push({
        type: 'citation',
        sourceId: source.sourceId,
        title: source.title,
      });
      continue;
    }
    if (part.type === 'file') {
      const file = part as Partial<HazeAiFilePart>;
      parts.push({
        type: 'file',
        mediaType: file.mediaType,
        filename: file.filename,
        url: file.url,
        data: file.data,
      });
      continue;
    }

    if (typeof part.type === 'string') {
      const data: HazeAiDataPart = {
        type: 'data',
        name: part.type,
        data: Object.fromEntries(
          Object.entries(part).filter(([key]) => key !== 'type')
        ),
      };
      parts.push(data);
    }
  }

  return {
    id: message.id,
    role: mapAiSdkRole(message.role),
    parts,
    metadata: message.metadata,
  };
}

export function fromAiSdkMessages(
  messages: readonly AiSdkLikeMessage[]
): HazeAiMessage[] {
  return messages.map(fromAiSdkMessage);
}

function mapCopilotKitRole(role: string): HazeAiRole {
  if (role === 'developer') return 'system';
  if (role === 'system' || role === 'user' || role === 'tool') return role;
  return 'assistant';
}

function parseToolInput(value: unknown): unknown {
  return typeof value === 'string' ? (safeJson(value) ?? value) : value;
}

function mapCopilotKitToolCall(
  call: CopilotKitLikeToolCall,
  messageId: string,
  index: number
): HazeAiPart {
  const id = call.id ?? `${messageId}:tool-${index}`;
  const name = call.function?.name ?? call.name ?? 'tool';
  const args = call.function?.arguments ?? call.arguments;
  const status: HazeAiToolStatus =
    call.status === 'complete' || call.output !== undefined
      ? 'complete'
      : call.status === 'error'
        ? 'error'
        : call.status === 'denied'
          ? 'denied'
          : 'pending';
  return {
    type: 'tool',
    id,
    name,
    status,
    input: parseToolInput(args),
    output: call.output,
  };
}

function mapCopilotKitContent(
  content: CopilotKitLikeMessage['content']
): HazeAiPart[] {
  if (content === null || content === undefined) return [];
  if (typeof content === 'string') {
    return content === '' ? [] : [{ type: 'text', text: content }];
  }
  const parts: HazeAiPart[] = [];
  for (const item of content) {
    if (typeof item === 'string') {
      if (item !== '') parts.push({ type: 'text', text: item });
      continue;
    }
    const type = item.type ?? 'text';
    if (type === 'text' && typeof item.text === 'string') {
      parts.push({ type: 'text', text: item.text });
    } else if (type === 'reasoning' && typeof item.text === 'string') {
      parts.push({ type: 'reasoning', text: item.text });
    } else if (type === 'image' || type === 'file') {
      parts.push({
        type: 'file',
        mediaType: item.mediaType,
        filename: item.filename,
        url: item.url,
      });
    } else {
      parts.push({ type: 'data', name: type, data: item });
    }
  }
  return parts;
}

/**
 * Map a CopilotKit runtime message (v1 `Message` or v2 AG-UI message shape)
 * onto the transport-agnostic haze-ui contract without importing CopilotKit.
 */
export function fromCopilotKitMessage(
  message: CopilotKitLikeMessage
): HazeAiMessage {
  const role = mapCopilotKitRole(message.role);
  const parts = mapCopilotKitContent(message.content);
  if (message.toolCalls !== undefined) {
    for (const [index, call] of message.toolCalls.entries()) {
      parts.push(mapCopilotKitToolCall(call, message.id, index));
    }
  }
  if (role === 'tool' && message.toolCallId !== undefined) {
    const output = parts.find((part) => part.type === 'text');
    parts.unshift({
      type: 'tool',
      id: message.toolCallId,
      name: message.name ?? 'tool',
      status: 'complete',
      output: output?.type === 'text' ? output.text : message.content,
    });
  }
  return {
    id: message.id,
    role,
    name: message.name,
    parts,
    metadata: message.metadata,
  };
}

export function fromCopilotKitMessages(
  messages: readonly CopilotKitLikeMessage[]
): HazeAiMessage[] {
  return messages.map(fromCopilotKitMessage);
}

/**
 * CopilotKit's runtime event stream is AG-UI compatible, so the AG-UI
 * reducer is the CopilotKit event adapter too.
 */
export type CopilotKitEvent = AgUiEvent;
export const applyCopilotKitEvent = applyAgUiEvent;
export const fromCopilotKitEvent = applyAgUiEvent;

/** Structural subset of AG-UI event fields used by the reducer. */
export type AgUiEvent = {
  type: string;
  messageId?: string;
  role?: string;
  delta?: string;
  content?: string;
  name?: string;
  toolCallId?: string;
  toolCallName?: string;
  parentMessageId?: string;
  value?: string;
  result?: unknown;
  error?: string;
  code?: string;
  [key: string]: unknown;
};

function findMessage(
  messages: readonly HazeAiMessage[],
  id: string | undefined
): HazeAiMessage | undefined {
  if (id !== undefined) return messages.find((message) => message.id === id);
  for (let index = messages.length - 1; index >= 0; index -= 1) {
    const message = messages[index]!;
    if (message.role === 'assistant') return message;
  }
  return messages[messages.length - 1];
}

function updateMessage(
  messages: readonly HazeAiMessage[],
  id: string | undefined,
  update: (message: HazeAiMessage) => HazeAiMessage
): HazeAiMessage[] {
  const target = findMessage(messages, id);
  if (!target) return [...messages];
  return messages.map((message) =>
    message.id === target.id ? update(message) : message
  );
}

function upsertText(
  message: HazeAiMessage,
  delta: string,
  kind: 'text' | 'reasoning' = 'text'
): HazeAiMessage {
  const parts = [...message.parts];
  const last = parts[parts.length - 1];
  if (last?.type === kind) {
    parts[parts.length - 1] = { ...last, text: last.text + delta };
  } else {
    parts.push({ type: kind, text: delta });
  }
  return { ...message, parts };
}

function ensureMessage(
  messages: readonly HazeAiMessage[],
  id: string,
  role: HazeAiRole
): HazeAiMessage[] {
  if (messages.some((message) => message.id === id)) return [...messages];
  return [
    ...messages,
    { id, role, status: 'streaming', parts: [] },
  ];
}

function findToolPart(
  messages: readonly HazeAiMessage[],
  toolCallId: string | undefined
): { messageId: string; partIndex: number } | null {
  if (!toolCallId) return null;
  for (let messageIndex = messages.length - 1; messageIndex >= 0; messageIndex -= 1) {
    const message = messages[messageIndex]!;
    for (let partIndex = message.parts.length - 1; partIndex >= 0; partIndex -= 1) {
      const part = message.parts[partIndex]!;
      if (part.type === 'tool' && part.id === toolCallId) {
        return { messageId: message.id, partIndex };
      }
    }
  }
  return null;
}

/**
 * Pure AG-UI event reducer. Feed events in arrival order and keep the
 * returned immutable message list; text/reasoning/tool deltas update in place
 * without resetting previously rendered parts.
 */
export function applyAgUiEvent(
  messages: readonly HazeAiMessage[],
  event: AgUiEvent
): HazeAiMessage[] {
  const messageId = event.messageId ?? event.parentMessageId;

  switch (event.type) {
    case 'TEXT_MESSAGE_START': {
      if (!messageId) return [...messages];
      const role: HazeAiRole =
        event.role === 'user' || event.role === 'system' || event.role === 'tool'
          ? event.role
          : 'assistant';
      const exists = messages.some((message) => message.id === messageId);
      if (exists) {
        return updateMessage(messages, messageId, (message) => ({
          ...message,
          role,
          status: 'streaming',
        }));
      }
      return [
        ...messages,
        {
          id: messageId,
          role,
          name: event.name,
          status: 'streaming',
          parts: [],
        },
      ];
    }
    case 'TEXT_MESSAGE_CONTENT':
    case 'TEXT_MESSAGE_CHUNK': {
      const delta = event.delta ?? event.content ?? '';
      if (messageId) {
        const ensured = ensureMessage(messages, messageId, 'assistant');
        return updateMessage(ensured, messageId, (message) =>
          upsertText({ ...message, status: 'streaming' }, delta)
        );
      }
      return updateMessage(messages, undefined, (message) =>
        upsertText({ ...message, status: 'streaming' }, delta)
      );
    }
    case 'TEXT_MESSAGE_END': {
      if (messageId) {
        return updateMessage(messages, messageId, (message) => ({
          ...message,
          status: 'sent',
        }));
      }
      return updateMessage(messages, undefined, (message) => ({
        ...message,
        status: 'sent',
      }));
    }
    case 'REASONING_MESSAGE_START':
    case 'REASONING_START': {
      if (!messageId) return [...messages];
      const ensured = ensureMessage(messages, messageId, 'assistant');
      return updateMessage(ensured, messageId, (message) => ({
        ...message,
        status: 'streaming',
      }));
    }
    case 'REASONING_MESSAGE_CONTENT':
    case 'REASONING_MESSAGE_CHUNK': {
      const delta = event.delta ?? event.content ?? '';
      const targetId = messageId ?? findMessage(messages, undefined)?.id;
      if (!targetId) return [...messages];
      const ensured = ensureMessage(messages, targetId, 'assistant');
      return updateMessage(ensured, targetId, (message) =>
        upsertText(message, delta, 'reasoning')
      );
    }
    case 'TOOL_CALL_START': {
      const toolCallId = event.toolCallId ?? event.messageId ?? `tool-${messages.length}`;
      const targetId =
        messageId ?? findMessage(messages, undefined)?.id ?? `${toolCallId}:message`;
      const ensured = ensureMessage(messages, targetId, 'assistant');
      return updateMessage(ensured, targetId, (message) => {
        if (message.parts.some((part) => part.type === 'tool' && part.id === toolCallId)) {
          return message;
        }
        return {
          ...message,
          status: 'streaming',
          parts: [
            ...message.parts,
            {
              type: 'tool',
              id: toolCallId,
              name: event.toolCallName ?? event.name ?? 'tool',
              status: 'streaming',
              input: '',
            },
          ],
        };
      });
    }
    case 'TOOL_CALL_ARGS':
    case 'TOOL_CALL_CHUNK': {
      const found = findToolPart(messages, event.toolCallId);
      if (!found) return [...messages];
      return messages.map((message) => {
        if (message.id !== found.messageId) return message;
        const parts = [...message.parts];
        const part = parts[found.partIndex]!;
        if (part.type !== 'tool') return message;
        const delta = event.delta ?? event.value ?? '';
        const input =
          typeof part.input === 'string'
            ? part.input + delta
            : typeof part.input === 'object' && part.input !== null
              ? { ...(part.input as Record<string, unknown>), ...(safeJson(delta) as Record<string, unknown> | undefined) }
              : delta;
        parts[found.partIndex] = { ...part, input, status: 'streaming' };
        return { ...message, parts };
      });
    }
    case 'TOOL_CALL_END': {
      const found = findToolPart(messages, event.toolCallId);
      if (!found) return [...messages];
      return messages.map((message) => {
        if (message.id !== found.messageId) return message;
        const parts = [...message.parts];
        const part = parts[found.partIndex]!;
        if (part.type !== 'tool') return message;
        const input =
          typeof part.input === 'string'
            ? (safeJson(part.input) ?? part.input)
            : part.input;
        parts[found.partIndex] = { ...part, input, status: 'pending' };
        return { ...message, parts };
      });
    }
    case 'TOOL_CALL_RESULT': {
      const found = findToolPart(messages, event.toolCallId);
      if (!found) return [...messages];
      return messages.map((message) => {
        if (message.id !== found.messageId) return message;
        const parts = [...message.parts];
        const part = parts[found.partIndex]!;
        if (part.type !== 'tool') return message;
        parts[found.partIndex] = {
          ...part,
          status: 'complete',
          output: event.result ?? event.content,
        };
        return { ...message, parts };
      });
    }
    case 'RUN_ERROR': {
      const target = findMessage(messages, messageId);
      if (!target) return [...messages];
      return updateMessage(messages, target.id, (message) => ({
        ...message,
        status: 'error',
        parts: [
          ...message.parts,
          { type: 'error', message: event.error ?? 'Run failed', code: event.code },
        ],
      }));
    }
    case 'RUN_FINISHED': {
      return messages.map((message) =>
        message.status === 'streaming'
          ? { ...message, status: 'sent' }
          : message
      );
    }
    case 'MESSAGES_SNAPSHOT': {
      const snapshot = event.messages;
      return Array.isArray(snapshot)
        ? (snapshot as HazeAiMessage[]).map((message) => ({
            ...message,
            parts: [...message.parts],
          }))
        : [...messages];
    }
    default:
      return [...messages];
  }
}

export const fromAgUiEvent = applyAgUiEvent;

function safeJson(value: string): unknown {
  try {
    return JSON.parse(value);
  } catch {
    return undefined;
  }
}

/** Collapse a message contract into the props the visual components need. */
export function toMessageView(message: HazeAiMessage): HazeAiMessageView {
  const textParts: string[] = [];
  const reasoning: string[] = [];
  const tools: HazeAiMessageView['tools'] = [];
  const citations: HazeAiMessageView['citations'] = [];
  const approvals: HazeAiMessageView['approvals'] = [];
  const files: HazeAiFilePart[] = [];
  const errors: HazeAiMessageView['errors'] = [];

  for (const part of message.parts) {
    switch (part.type) {
      case 'text':
        textParts.push(part.text);
        break;
      case 'reasoning':
        reasoning.push(part.text);
        break;
      case 'tool':
        tools.push({
          toolCallId: part.id,
          name: part.name,
          status: part.status,
          input: part.input,
          output: part.output,
          error: part.error,
        });
        break;
      case 'citation':
        citations.push({
          sourceId: part.sourceId,
          url: part.url,
          title: part.title,
          quote: part.quote,
        });
        break;
      case 'approval':
        approvals.push({
          id: part.id,
          title: part.title,
          detail: part.detail,
          status: part.status,
          reason: part.reason,
        });
        break;
      case 'file':
        files.push({
          type: 'file',
          mediaType: part.mediaType,
          filename: part.filename,
          url: part.url,
          data: part.data,
        });
        break;
      case 'error':
        errors.push({ message: part.message, code: part.code });
        break;
      default:
        break;
    }
  }

  return {
    role: message.role,
    name: message.name,
    timestamp: message.timestamp,
    status: message.status === 'streaming' ? undefined : message.status,
    streaming: message.status === 'streaming',
    text: textParts.join(''),
    reasoning,
    tools,
    citations,
    approvals,
    files,
    errors,
  };
}
