import type { ReactNode, Ref } from 'react';

import { css } from '@linaria/core';

import { useFailedSrc } from '../../utils/use-failed-src';

import { avatarBase, avatarSizes } from './avatar-styles';

type AvatarProps = {
  src?: string;
  alt?: string;
  size?: 'sm' | 'md' | 'lg';
  fallback?: ReactNode;
  className?: string;
  ref?: Ref<HTMLSpanElement>;
};

const avatarChrome = css`
  overflow: hidden;
  user-select: none;
  flex-shrink: 0;
`;

const imgStyle = css`
  width: 100%;
  height: 100%;
  object-fit: cover;
`;

export default function Avatar({
  src,
  alt,
  size = 'md',
  fallback,
  className,
  ref,
}: AvatarProps) {
  const [error, markFailed] = useFailedSrc(src);

  return (
    <span
      ref={ref}
      data-slot="avatar"
      x-class={[avatarBase, avatarChrome, avatarSizes[size], className]}
    >
      {src && !error ? (
        <img
          data-slot="img"
          x-class={[imgStyle]}
          src={src}
          alt={alt ?? ''}
          onError={markFailed}
        />
      ) : (
        (fallback ?? <span data-slot="img">{alt?.charAt(0).toUpperCase() ?? '?'}</span>)
      )}
    </span>
  );
}

export type { AvatarProps };
