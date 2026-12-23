import type { ComponentPropsWithoutRef, ReactNode } from 'react';

import { useCallback, useEffect, useRef, useState } from 'react';
import { css } from '@linaria/core';

import { focusRingVisible } from '../../utils/focus-ring';

import { useStrings } from '../LocaleProvider';
import VirtualList from '../VirtualList/VirtualList';

const BOTTOM_THRESHOLD = 40;

type ChatContainerVirtualized<T> = {
  items: T[];
  renderItem: (item: T, index: number) => ReactNode;
  /** Viewport height of the inner virtual scroller, in pixels. */
  height: number;
  /** Fixed row height, or the fallback estimate when `estimatedItemHeight` is set. */
  itemHeight?: number;
  /** Enable dynamic height measurement; requires ResizeObserver in the browser. */
  estimatedItemHeight?: number;
  overscan?: number;
  /** Keep the newest items anchored at the bottom (default true). */
  reverse?: boolean;
};

type ChatContainerProps<T = unknown> = {
  children?: ReactNode;
  autoScroll?: boolean;
  unreadLabel?: ReactNode;
  className?: string;
  /** Optional dynamic-height list path for long conversations. */
  virtualized?: ChatContainerVirtualized<T>;
} & Omit<ComponentPropsWithoutRef<'div'>, 'children'>;

const container = css`
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  font-family: var(--haze-font-sans);
  padding: var(--haze-space-4);
  gap: var(--haze-space-1);
`;

const content = css`
  display: flex;
  flex-direction: column;
  flex: none;
  gap: inherit;
`;

const virtualizedContent = css`
  overflow: hidden;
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

export default function ChatContainer<T = unknown>({
  children,
  autoScroll = true,
  unreadLabel,
  className,
  virtualized,
  ...rest
}: ChatContainerProps<T>) {
  const ref = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [showJump, setShowJump] = useState(false);
  const atBottomRef = useRef(true);
  const isVirtualized = Boolean(virtualized);
  const strings = useStrings('chat');

  const jumpToBottom = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    atBottomRef.current = true;
    el.scrollTop = el.scrollHeight;
    setShowJump(false);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el || !autoScroll || isVirtualized) return;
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
  }, [autoScroll, isVirtualized]);

  useEffect(() => {
    if (!autoScroll || isVirtualized) return;
    const el = ref.current;
    const contentEl = contentRef.current;
    if (!el || !contentEl) return;

    let frame: number | null = null;
    const apply = () => {
      frame = null;
      const node = ref.current;
      if (!node) return;
      if (atBottomRef.current) node.scrollTop = node.scrollHeight;
      else setShowJump(true);
    };
    const schedule = () => {
      if (atBottomRef.current && typeof requestAnimationFrame === 'function') {
        if (frame === null) frame = requestAnimationFrame(apply);
        return;
      }
      apply();
    };

    if (typeof ResizeObserver === 'function') {
      const observer = new ResizeObserver(schedule);
      observer.observe(contentEl);
      return () => {
        observer.disconnect();
        if (frame !== null) cancelAnimationFrame(frame);
      };
    }

    // jsdom / engines without ResizeObserver: keep the previous behavior
    // without forcing tests to install a layout engine.
    if (typeof MutationObserver === 'function') {
      const observer = new MutationObserver(schedule);
      observer.observe(contentEl, { childList: true, subtree: true, characterData: true });
      return () => {
        observer.disconnect();
        if (frame !== null) cancelAnimationFrame(frame);
      };
    }
    return undefined;
  }, [autoScroll, isVirtualized]);

  if (virtualized) {
    const itemHeight = virtualized.itemHeight ?? virtualized.estimatedItemHeight ?? 64;
    return (
      <div
        ref={ref}
        data-slot='chat-container'
        x-class={[container, virtualizedContent, className]}
        {...rest}
      >
        <VirtualList
          items={virtualized.items}
          height={virtualized.height}
          itemHeight={itemHeight}
          estimatedItemHeight={virtualized.estimatedItemHeight}
          overscan={virtualized.overscan}
          reverse={virtualized.reverse ?? true}
          renderItem={virtualized.renderItem}
        />
      </div>
    );
  }

  return (
    <div ref={ref} data-slot='chat-container' x-class={[container, className]} {...rest}>
      <div ref={contentRef} data-slot='chat-content' x-class={[content]}>
        {children}
      </div>
      {autoScroll && showJump && (
        <button type='button' data-slot='jump-button' x-class={[jumpPill, focusRingVisible]} onClick={jumpToBottom}>
          <span aria-hidden='true'>&darr;</span>
          {unreadLabel ?? strings.newMessages}
        </button>
      )}
    </div>
  );
}

export type { ChatContainerProps, ChatContainerVirtualized };
