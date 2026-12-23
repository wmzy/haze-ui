/** Provider-agnostic message/part contracts for haze-ui's AI surfaces. */
export type HazeAiRole = 'system' | 'user' | 'assistant' | 'tool';

export type HazeAiToolStatus =
  | 'streaming'
  | 'pending'
  | 'complete'
  | 'error'
  | 'denied';

export type HazeAiTextPart = {
  type: 'text';
  text: string;
};

export type HazeAiReasoningPart = {
  type: 'reasoning';
  text: string;
};

export type HazeAiToolPart = {
  type: 'tool';
  id: string;
  name: string;
  status: HazeAiToolStatus;
  input?: unknown;
  output?: unknown;
  error?: string;
};

export type HazeAiCitationPart = {
  type: 'citation';
  url?: string;
  title?: string;
  quote?: string;
  sourceId?: string;
};

export type HazeAiApprovalStatus = 'pending' | 'approved' | 'denied';

export type HazeAiApprovalPart = {
  type: 'approval';
  id: string;
  title?: string;
  detail?: string;
  status: HazeAiApprovalStatus;
  reason?: string;
};

export type HazeAiFilePart = {
  type: 'file';
  mediaType?: string;
  filename?: string;
  url?: string;
  data?: string;
};

export type HazeAiErrorPart = {
  type: 'error';
  message: string;
  code?: string;
};

export type HazeAiDataPart = {
  type: 'data';
  name?: string;
  data: unknown;
};

export type HazeAiPart =
  | HazeAiTextPart
  | HazeAiReasoningPart
  | HazeAiToolPart
  | HazeAiCitationPart
  | HazeAiApprovalPart
  | HazeAiFilePart
  | HazeAiErrorPart
  | HazeAiDataPart;

export type HazeAiMessage = {
  id: string;
  role: HazeAiRole;
  name?: string;
  timestamp?: string;
  status?: 'sending' | 'streaming' | 'sent' | 'error';
  parts: HazeAiPart[];
  metadata?: Record<string, unknown>;
};

export type HazeAiMessageView = {
  role: HazeAiRole;
  name?: string;
  timestamp?: string;
  status?: 'sending' | 'sent' | 'error';
  streaming: boolean;
  text: string;
  reasoning: string[];
  tools: {
    toolCallId: string;
    name: string;
    status: HazeAiToolStatus;
    input?: unknown;
    output?: unknown;
    error?: string;
  }[];
  citations: {
    sourceId?: string;
    url?: string;
    title?: string;
    quote?: string;
  }[];
  approvals: {
    id: string;
    title?: string;
    detail?: string;
    status: HazeAiApprovalStatus;
    reason?: string;
  }[];
  files: HazeAiFilePart[];
  errors: { message: string; code?: string }[];
};
