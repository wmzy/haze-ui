import type { ComponentPropsWithoutRef, ReactNode } from 'react';

import { useCallback, useEffect, useRef, useState } from 'react';
import { css } from '@linaria/core';

import { useMutationObserver } from '../../hooks/useMutationObserver';
import { focusRingVisible } from '../../utils/focus-ring';
import { useMergedRefs } from '../../utils/refs';

import { useStrings } from '../LocaleProvider';

const BOTTOM_THRESHOLD = 40;

type ChatContainerProps = {
  children: ReactNode;
  autoScroll?: boolean;
  unreadLabel?: ReactNode;
  className?: string;
} & Omit<ComponentPropsWithoutRef<'div'>, 'children'>;

const container = css`
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  font-family: var(--haze-font-sans);
  padding: var(--haze-space-4);
  gap: var(--haze-space-1);
`;

const jumpPill = css`
  position: sticky;
  bottom: var(--haze-space-2);
  z-index: var(--haze-z-local-1);
  align-self: center;
  display: inline-flex;
  align-items: center;
  gap: var(--haze-space-1);
  padding: var(--haze-space-1) var(--haze-space-3);
  border: 1px solid var(--haze-color-border);
  border-radius: var(--haze-radius-full);
  background: var(--haze-color-bg);
  box-shadow: var(--haze-shadow-md);
  color: var(--haze-color-primary);
  font-family: var(--haze-font-sans);
  font-size: var(--haze-text-sm);
  font-weight: var(--haze-weight-medium);
  cursor: pointer;
  transition: border-color var(--haze-duration-fast) var(--haze-ease),
    box-shadow var(--haze-duration-fast) var(--haze-ease);

  &:hover {
    border-color: var(--haze-color-primary);
  }

`;

export default function ChatContainer({
  children,
  autoScroll = true,
  unreadLabel,
  className,
  ...rest
}: ChatContainerProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [showJump, setShowJump] = useState(false);
  const atBottomRef = useRef(true);
  const strings = useStrings('chat');

  const jumpToBottom = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    atBottomRef.current = true;
    el.scrollTop = el.scrollHeight;
    setShowJump(false);
  }, []);

  const [observeRef] = useMutationObserver(() => {
    const el = ref.current;
    if (!el) return;
    if (atBottomRef.current) el.scrollTop = el.scrollHeight;
    else setShowJump(true);
  }, { childList: true, subtree: true, enabled: autoScroll });

  const setContainerRef = useMergedRefs(ref, observeRef);

  useEffect(() => {
    const el = ref.current;
    if (!el || !autoScroll) return;
    const distanceFromBottom = () =>
      el.scrollHeight - el.scrollTop - el.clientHeight;
    const onScroll = () => {
      atBottomRef.current = distanceFromBottom() < BOTTOM_THRESHOLD;
      if (atBottomRef.current) setShowJump(false);
    };
    el.addEventListener('scroll', onScroll, { passive: true });
    atBottomRef.current = true;
    el.scrollTop = el.scrollHeight;
    return () => {
      el.removeEventListener('scroll', onScroll);
    };
  }, [autoScroll]);

  return (
    <div ref={setContainerRef} data-slot='chat-container' x-class={[container, className]} {...rest}>
      {children}
      {autoScroll && showJump && (
        <button type='button' data-slot='jump-button' x-class={[jumpPill, focusRingVisible]} onClick={jumpToBottom}>
          <span aria-hidden='true'>&darr;</span>
          {unreadLabel ?? strings.newMessages}
        </button>
      )}
    </div>
  );
}

export type { ChatContainerProps };
