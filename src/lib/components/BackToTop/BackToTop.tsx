import type { CSSProperties, ComponentPropsWithRef, ElementType, MouseEvent } from 'react';

import { useEffect, useState, useCallback, useSyncExternalStore } from 'react';
import { css } from '@linaria/core';

import { focusRingVisible } from '../../utils/focus-ring';
import { fab, shapes, variants, anchored } from '../FloatButton/float-button-styles';
import { useStrings } from '../LocaleProvider';

type BackToTopOwnProps = {
  threshold?: number;
  onClick?: (event: MouseEvent<HTMLElement>) => void;
};

type BackToTopProps<T extends ElementType = 'button'> = BackToTopOwnProps & {
  as?: T;
} & Omit<ComponentPropsWithRef<T>, keyof BackToTopOwnProps | 'as' | 'type'>;

const iconOnly = css`
  &[data-slot='back-to-top'] {
    box-sizing: border-box;
    padding-inline: 0;
    font-size: var(--haze-text-lg);
    font-weight: var(--haze-weight-normal);
    transition:
      opacity var(--haze-duration-normal),
      transform var(--haze-duration-normal),
      visibility var(--haze-duration-normal);
  }

  &[data-slot='back-to-top']:hover:not(:focus-visible) {
    transform: translateY(-2px);
    box-shadow: var(--haze-shadow-lg);
  }
`;

const hidden = css`
  visibility: hidden;
  opacity: 0;
  pointer-events: none;
  transform: translateY(1rem);
`;

const scrollDriven = css`
  &[data-slot='back-to-top'] {
    animation: haze-back-to-top-reveal linear both;
    animation-timeline: scroll();
    animation-range: 0 var(--haze-back-to-top-threshold, 300px);
  }

  @keyframes haze-back-to-top-reveal {
    from {
      visibility: hidden;
      opacity: 0;
      pointer-events: none;
      transform: translateY(1rem);
    }

    to {
      visibility: visible;
      opacity: 1;
      pointer-events: auto;
      transform: translateY(0);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    &[data-slot='back-to-top'] {
      animation-name: haze-back-to-top-reveal-reduced;
    }

    @keyframes haze-back-to-top-reveal-reduced {
      from {
        visibility: hidden;
        opacity: 0;
        pointer-events: none;
      }

      to {
        visibility: visible;
        opacity: 1;
        pointer-events: auto;
      }
    }
  }
`;

const subscribeNever = () => () => undefined;
const snapshotMounted = () => true;
const snapshotUnmounted = () => false;

function supportsScrollTimeline(): boolean {
  return (
    typeof CSS !== 'undefined' &&
    typeof CSS.supports === 'function' &&
    CSS.supports('animation-timeline: scroll()')
  );
}

export default function BackToTop<T extends ElementType = 'button'>({
  threshold = 300,
  as,
  className,
  children = '↑',
  onClick,
  style,
  ...rest
}: BackToTopProps<T>) {
  const [visible, setVisible] = useState(() =>
    typeof window === 'undefined' ? false : window.scrollY > threshold
  );
  const engineKnown = useSyncExternalStore(
    subscribeNever,
    snapshotMounted,
    snapshotUnmounted
  );
  const nativeScrollDriven = engineKnown && supportsScrollTimeline();
  const strings = useStrings('backToTop');

  const handleScroll = useCallback(() => {
    setVisible(window.scrollY > threshold);
  }, [threshold]);

  useEffect(() => {
    if (nativeScrollDriven) return;
    // Engines without CSS scroll-driven animations keep the JS listener.
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [handleScroll, nativeScrollDriven]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const Tag = (as ?? 'button');
  const isNativeButton = as === undefined || as === 'button';

  return (
    <Tag
      {...(isNativeButton ? { type: 'button' as const } : {})}
      data-slot='back-to-top'
      data-scroll-driven={nativeScrollDriven || undefined}
      x-class={[
        fab,
        focusRingVisible,
        shapes.circle,
        variants.solid,
        anchored,
        iconOnly,
        nativeScrollDriven ? scrollDriven : !visible && hidden,
        className,
      ]}
      style={
        {
          '--haze-back-to-top-threshold': `${threshold}px`,
          ...style,
        } as CSSProperties
      }
      aria-label={strings.label}
      {...rest}
      onClick={(event: MouseEvent<HTMLElement>) => {
        onClick?.(event);
        scrollToTop();
      }}
    >
      {children}
    </Tag>
  );
}

export type { BackToTopOwnProps, BackToTopProps };
