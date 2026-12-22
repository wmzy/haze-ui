import type { ComponentPropsWithRef, ElementType, MouseEvent } from 'react';

import { useEffect, useState, useCallback } from 'react';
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

export default function BackToTop<T extends ElementType = 'button'>({
  threshold = 300,
  as,
  className,
  children = '↑',
  onClick,
  ...rest
}: BackToTopProps<T>) {
  const [visible, setVisible] = useState(false);
  const strings = useStrings('backToTop');

  const handleScroll = useCallback(() => {
    setVisible(window.scrollY > threshold);
  }, [threshold]);

  useEffect(() => {
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [handleScroll]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const Tag = (as ?? 'button');
  const isNativeButton = as === undefined || as === 'button';

  return (
    <Tag
      {...(isNativeButton ? { type: 'button' as const } : {})}
      data-slot='back-to-top'
      x-class={[fab, focusRingVisible, shapes.circle, variants.solid, anchored, iconOnly, !visible && hidden, className]}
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
