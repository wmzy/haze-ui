import type {
  ChatStatusLike,
  UIPartLike,
  UIMessageLike,
  UseChatLike,
} from './ai-chat-adapter';

import { useCallback, useEffect, useRef, useState } from 'react';


let seq = 0;
const uid = (prefix: string): string => `${prefix}-${++seq}`;

const REVEAL_MS_PER_CHAR = 20;

const WELCOME: UIMessageLike = {
  id: 'welcome',
  role: 'assistant',
  parts: [
    {
      type: 'text',
      state: 'done',
      text: 'Ask me about haze-ui — for example: "How does haze-ui ship per-component CSS?"',
    },
  ],
};

const CSS_REASONING =
  'The user asks about CSS delivery. haze-ui is a Linaria library — zero runtime — so styles are extracted at build time. The library build emits one CSS file per module, and a split script groups them into per-component subpaths plus an aggregate stylesheet. I should check the docs for the exact loading modes before answering.';

const CSS_ANSWER = `haze-ui ships **two CSS loading modes**:

1. Per-component subpaths — \`import 'haze-ui/css/button'\` pulls only what you mount.
2. The aggregate — \`import 'haze-ui/styles.css'\` covers everything at once.

Both are plain build artifacts (Linaria extracts them at build time, no runtime CSS-in-JS), and a manifest maps every export to its CSS file so tooling never guesses.`;

const GENERIC_REASONING = (question: string): string =>
  `Parsing the request: "${question}". No tool call needed — answer from the component catalog directly, and keep it short.`;

const GENERIC_ANSWER = (question: string): string =>
  `About "${question}" — haze-ui's agent surface is a set of presentational components: ChatContainer owns scrolling, ChatMessage the bubbles, StreamingText the typewriter reveal, ToolCallCard tool input/output, ThinkingIndicator the waiting dots, and ChatInput the composer. Pair them with any runtime; this demo drives them through the same adapter you would use with a real one.`;

const CSS_TOOL_INPUT = (question: string): { query: string } => ({ query: question });

const CSS_TOOL_OUTPUT = {
  files: ['css/loading-modes.md', 'css/manifest.json'],
  loadingModes: 2,
} as const;


const CSS_PLAN_STEPS = [
  { id: 'plan-find-docs', label: 'Locate the CSS docs' },
  { id: 'plan-check-modes', label: 'Check both loading modes' },
  { id: 'plan-summarize', label: 'Summarize the manifest' },
] as const;

type PlanPhase = 'draft' | 'active' | 'done';
type PlanStepStatus = 'pending' | 'in_progress' | 'completed';

const planData = (state: PlanPhase, statuses: PlanStepStatus[]) => ({
  state,
  steps: CSS_PLAN_STEPS.map((step, i) => ({ ...step, status: statuses[i] ?? 'pending' })),
});
const planPart = (state: PlanPhase, statuses: PlanStepStatus[]): UIPartLike => ({
  type: 'data-plan',
  id: 'plan-css',
  data: planData(state, statuses),
});

const queueData = (
  emit: 'sending' | 'failed',
  cdn: 'sending' | 'queued'
) => ({
  items: [
    {
      id: 'q-emit',
      title: 'Emit loading-modes.md',
      description: emit === 'failed' ? '403 — docs storage quota exceeded' : undefined,
      status: emit,
    },
    { id: 'q-cdn', title: 'Refresh the CDN manifest', status: cdn },
  ],
});
const queuePart = (emit: 'sending' | 'failed', cdn: 'sending' | 'queued'): UIPartLike => ({
  type: 'data-queue',
  id: 'queue-css',
  data: queueData(emit, cdn),
});

const asParts = (value: unknown): UIPartLike[] =>
  Array.isArray(value) ? (value as UIPartLike[]) : [];

type Patch = (parts: UIPartLike[]) => UIPartLike[];
const pushPart = (part: UIPartLike): Patch => (parts) => [...parts, part];
const patchPart =
  (index: number, patch: Record<string, unknown>): Patch =>
  (parts) =>
    parts.map((p, i) => (i === index ? { ...p, ...patch } : p));

export function useMockChat(): UseChatLike {
  const [messages, setMessages] = useState<UIMessageLike[]>([WELCOME]);
  const [status, setStatus] = useState<ChatStatusLike>('ready');
  const [error, setError] = useState<string | undefined>(undefined);

  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const statusRef = useRef<ChatStatusLike>('ready');
  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  const clearTimers = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const runReply = useCallback(
    (question: string) => {
      clearTimers();
      const assistantId = uid('assistant');
      const isCss = /css|style|stylesheet/i.test(question);
      const wantsError = /\b(error|fail|crash)\b/i.test(question);

      const at = (ms: number, patch: Patch) => {
        timers.current.push(
          setTimeout(() => {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId
                  ? { ...m, parts: patch(asParts(m.parts)) }
                  : m
              )
            );
          }, ms)
        );
      };

      setMessages((prev) => [...prev, { id: assistantId, role: 'assistant', parts: [] }]);
      setStatus('streaming');

      if (wantsError) {
        timers.current.push(
          setTimeout(() => {
            setError('Mock transport error — simulated failure.');
            setStatus('error');
          }, 700)
        );
        return;
      }

      const answer = isCss ? CSS_ANSWER : GENERIC_ANSWER(question);
      const reasoning = isCss ? CSS_REASONING : GENERIC_REASONING(question);
      let nextIndex = 0;
      let atMs = 0;
      const push = (ms: number, part: UIPartLike): number => {
        const index = nextIndex;
        nextIndex += 1;
        at(ms, pushPart(part));
        return index;
      };

      const reasoningIndex = push(atMs, {
        type: 'reasoning',
        text: reasoning,
        state: 'streaming',
      });
      atMs += 900;
      at(atMs, patchPart(reasoningIndex, {
        state: 'done',
        providerMetadata: { anthropic: { duration: 1240 } },
      }));

      if (isCss) {
        atMs += 100;
        const planIndex = push(atMs, planPart('draft', ['pending', 'pending', 'pending']));
        atMs += 200;
        at(atMs, patchPart(planIndex, { data: planData('active', ['in_progress', 'pending', 'pending']) }));

        atMs += 300;
        const toolIndex = push(atMs, {
          type: 'tool-searchDocs',
          toolCallId: uid('call'),
          states: ['input-streaming'],
        });
        at(atMs + 350, patchPart(toolIndex, { states: ['input-available'], input: CSS_TOOL_INPUT(question) }));
        atMs += 1500;
        at(atMs, patchPart(toolIndex, {
          states: ['output-available'],
          input: CSS_TOOL_INPUT(question),
          output: CSS_TOOL_OUTPUT,
        }));

        atMs += 200;
        at(atMs, patchPart(planIndex, { data: planData('active', ['completed', 'in_progress', 'pending']) }));
        atMs += 600;
        at(atMs, patchPart(planIndex, { data: planData('active', ['completed', 'completed', 'in_progress']) }));
        atMs += 600;
        at(atMs, patchPart(planIndex, { data: planData('done', ['completed', 'completed', 'completed']) }));
        atMs += 100;
      } else {
        atMs += 200;
      }

      const textIndex = push(atMs, { type: 'text', text: answer, state: 'streaming' });
      const revealEnd = atMs + answer.length * REVEAL_MS_PER_CHAR + 500;
      at(revealEnd, patchPart(textIndex, { state: 'done' }));
      if (isCss) {
        push(revealEnd + 60, {
          type: 'source',
          source: {
            sourceType: 'url',
            url: 'https://wmzy.github.io/haze-ui/',
            title: 'haze-ui docs — CSS loading modes',
            snippet:
              'Import per-component subpaths (haze-ui/css/button) or the aggregate styles.css; a manifest maps every export to its CSS file.',
          },
        });
        push(revealEnd + 120, {
          type: 'source',
          source: {
            sourceType: 'url',
            url: 'https://github.com/wmzy/haze-ui/blob/main/scripts/split-css.mjs',
            title: 'scripts/split-css.mjs',
            snippet:
              'Groups the per-module CSS output into per-component css/ subpaths plus the aggregate stylesheet.',
          },
        });
        const queueIndex = push(revealEnd + 180, queuePart('sending', 'queued'));
        at(revealEnd + 980, patchPart(queueIndex, { data: queueData('failed', 'queued') }));
        timers.current.push(setTimeout(() => setStatus('ready'), revealEnd + 1080));
      } else {
        timers.current.push(setTimeout(() => setStatus('ready'), revealEnd));
      }
    },
    [clearTimers]
  );

  const sendMessage = useCallback(
    (message: unknown) => {
      const m = message as { text?: unknown; content?: unknown };
      const raw = typeof m.text === 'string' ? m.text : m.content;
      const trimmed = (typeof raw === 'string' ? raw : '').trim();
      if (!trimmed || statusRef.current === 'submitted' || statusRef.current === 'streaming') {
        return;
      }
      setError(undefined);
      setMessages((prev) => [
        ...prev,
        { id: uid('user'), role: 'user', parts: [{ type: 'text', text: trimmed }] },
      ]);
      setStatus('submitted');
      timers.current.push(setTimeout(() => runReply(trimmed), 600));
    },
    [runReply]
  );

  const append = useCallback((message: unknown) => sendMessage(message), [sendMessage]);

  const stop = useCallback(() => {
    clearTimers();
    if (statusRef.current !== 'streaming' && statusRef.current !== 'submitted') return;
    setMessages((prev) =>
      prev.map((m) => ({
        ...m,
        parts: asParts(m.parts).map((p) =>
          p.state === 'streaming' ? { ...p, state: 'done' } : p
        ),
      }))
    );
    setStatus('ready');
  }, [clearTimers]);

  return { messages, status, error, sendMessage, append, stop };
}
