import type { ReactNode } from 'react';

import { useRef } from 'react';
import { css } from '@linaria/core';

import { useStrings } from '../LocaleProvider';
import { useStreamingAnnouncements } from '../../hooks/useStreamingAnnouncements';
import { srOnly } from '../../utils/sr-only';
import { CopyIconButton } from '../../utils/copy-icon-button';
import { quietIconButton } from '../../utils/quiet-button-skin';

type ChatMessageRole = 'user' | 'assistant' | 'system';

type ChatMessageProps = {
  role: ChatMessageRole;
  avatar?: ReactNode;
  name?: ReactNode;
  timestamp?: ReactNode;
  status?: 'sending' | 'sent' | 'error';
  streaming?: boolean;
  copyable?: boolean;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
};

const actionsRow = css`
  display: flex;
  align-items: center;
  gap: var(--haze-space-1);
  margin-top: var(--haze-space-1);
  opacity: 0;
  visibility: hidden;
  transition: opacity var(--haze-duration-fast) var(--haze-ease),
    visibility var(--haze-duration-fast) var(--haze-ease);

  [data-chat-actions]:hover &,
  [data-chat-actions]:focus-within & {
    opacity: 1;
    visibility: visible;
  }
`;

const wrapper = css`
  display: flex;
  gap: var(--haze-space-3);
  font-family: var(--haze-font-sans);
  padding: var(--haze-space-3) 0;
  opacity: 1;
  transform: translateY(0);
  transition:
    opacity var(--haze-duration-fast) var(--haze-ease),
    transform var(--haze-duration-fast) var(--haze-ease);

  @starting-style {
    opacity: 0;
    transform: translateY(4px);
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

const wrapperUser = css`
  flex-direction: row-reverse;
`;

const avatarSlot = css`
  flex-shrink: 0;
  width: 2rem;
  height: 2rem;
  border-radius: var(--haze-radius-full);
  background: var(--haze-color-bg-muted);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: var(--haze-text-sm);
  color: var(--haze-color-text-secondary);
`;

const body = css`
  max-width: 75%;
  min-width: 0;
`;

const header = css`
  display: flex;
  align-items: center;
  gap: var(--haze-space-2);
  margin-bottom: var(--haze-space-1);
  font-size: var(--haze-text-xs);
  color: var(--haze-color-text-secondary);
`;

const headerUser = css`
  flex-direction: row-reverse;
`;

const bubble = css`
  padding: var(--haze-space-3) var(--haze-space-4);
  border-radius: var(--haze-radius-lg);
  font-size: var(--haze-text-sm);
  line-height: var(--haze-leading-relaxed);
  word-break: break-word;
`;

const bubbleUser = css`
  background: var(--haze-color-primary);
  color: var(--haze-color-bg);
  border-end-end-radius: var(--haze-radius-sm);
`;

const bubbleAssistant = css`
  background: var(--haze-color-bg-muted);
  color: var(--haze-color-text);
  border-end-start-radius: var(--haze-radius-sm);
`;

const bubbleSystem = css`
  background: transparent;
  color: var(--haze-color-text-secondary);
  font-size: var(--haze-text-xs);
  text-align: center;
  padding: var(--haze-space-2);
`;

const statusText = css`
  font-size: var(--haze-text-xs);
  color: var(--haze-color-text-secondary);
  margin-top: var(--haze-space-1);
`;

const statusError = css`
  color: var(--haze-color-danger);
`;

const actionBtn = css`
  width: var(--haze-space-5);
  height: var(--haze-space-5);
  border-radius: var(--haze-radius-sm);
`;

const actionBtnCopied = css`
  &[data-slot='copy-button'] {
    color: var(--haze-color-success);
  }

  &[data-slot='copy-button']:hover {
    color: var(--haze-color-text);
  }
`;

function visibleText(root: HTMLElement | null): string {
  if (!root) return '';
  if (root.querySelector("[data-slot='live-region']") === null) {
    return root.textContent;
  }
  const clone = root.cloneNode(true) as HTMLElement;
  for (const region of clone.querySelectorAll("[data-slot='live-region']")) {
    region.remove();
  }
  return clone.textContent;
}

const roleMap = {
  user: bubbleUser,
  assistant: bubbleAssistant,
  system: bubbleSystem,
};

export default function ChatMessage({
  role,
  avatar,
  name,
  timestamp,
  status,
  streaming = false,
  copyable = false,
  actions,
  children,
  className,
}: ChatMessageProps) {
  const isUser = role === 'user';
  const strings = useStrings('chatMessage');
  const chatStrings = useStrings('chat');
  const bubbleRef = useRef<HTMLDivElement>(null);
  const showActions = copyable || actions !== undefined;

  const announced = useStreamingAnnouncements({
    active: streaming,
    getText: () => visibleText(bubbleRef.current),
  });

  return (
    <div
      data-slot='chat-message'
      x-class={[wrapper, isUser && wrapperUser, className]}
      data-chat-actions={showActions ? true : undefined}
    >
      {role !== 'system' && (
        <div data-slot='avatar' x-class={[avatarSlot]}>
          {avatar || (role === 'user' ? 'U' : 'A')}
        </div>
      )}
      <div data-slot='body' x-class={[body]}>
        {(name || timestamp) && (
          <div data-slot='header' x-class={[header, isUser && headerUser]}>
            {name && <span data-slot='name'>{name}</span>}
            {timestamp && <span data-slot='timestamp'>{timestamp}</span>}
          </div>
        )}
        <div
          data-slot='bubble'
          x-class={[bubble, roleMap[role]]}
          ref={bubbleRef}
          aria-busy={streaming || undefined}
        >
          {children}
        </div>
        {role === 'assistant' && (
          <span data-slot='live-region' role='status' x-class={[srOnly]}>
            {announced}
          </span>
        )}
        {showActions && (
          <div data-slot='actions' x-class={[actionsRow]}>
            {copyable && (
              <CopyIconButton
                label={chatStrings.copy}
                getValue={() => visibleText(bubbleRef.current)}
                className={[quietIconButton, actionBtn]}
                copiedClassName={actionBtnCopied}
              />
            )}
            {actions}
          </div>
        )}
        {status && (
          <div data-slot='status' x-class={[statusText, status === 'error' && statusError]}>
            {status === 'sending' && strings.sending}
            {status === 'sent' && strings.sent}
            {status === 'error' && strings.failedToSend}
          </div>
        )}
      </div>
    </div>
  );
}

export type { ChatMessageProps, ChatMessageRole };
