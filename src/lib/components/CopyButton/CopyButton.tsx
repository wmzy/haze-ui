import type { ElementType, MouseEvent, ReactNode } from 'react';

import type { ButtonProps } from '../Button';

import { Button } from '../Button';
import VisuallyHidden from '../VisuallyHidden/VisuallyHidden';
import { useStrings } from '../LocaleProvider';
import { useClipboard } from '../../hooks/useClipboard';
import { useResolvedButtonSize } from '../../utils/button-size';
import { Check } from '../../icons';
import { CopyGlyph } from '../../utils/copy-glyph';

import { copiedSkin, iconSizes } from './copy-button-styles';

type CopyButtonClassNames = {
  root?: string;
  icon?: string;
};

type CopyButtonOwnProps = {
  value?: string;
  getValue?: () => string;
  copiedTimeout?: number;
  copyLabel?: string;
  copiedLabel?: string;
  classNames?: CopyButtonClassNames;
  onClick?: (event: MouseEvent<HTMLElement>) => void;
};

type CopyButtonProps<T extends ElementType = 'button'> = CopyButtonOwnProps & {
  children?: ReactNode | ((copied: boolean) => ReactNode);
  as?: T;
} & Omit<ButtonProps<T>, keyof CopyButtonOwnProps | 'children' | 'as' | 'type'>;

export default function CopyButton<T extends ElementType = 'button'>({
  value,
  getValue,
  copiedTimeout = 2000,
  copyLabel,
  copiedLabel,
  variant = 'outline',
  square = true,
  size,
  classNames,
  className,
  as,
  children,
  onClick,
  ...rest
}: CopyButtonProps<T>) {
  const { copied, copy } = useClipboard(copiedTimeout);
  const strings = useStrings('copyButton');
  const copyText = copyLabel ?? strings.copy;
  const copiedText = copiedLabel ?? strings.copied;
  const resolvedSize = useResolvedButtonSize(size);
  const iconClass = iconSizes[resolvedSize];

  function handleClick(event: MouseEvent<HTMLElement>) {
    const text = getValue?.() ?? value;
    if (text !== undefined) void copy(text);
    onClick?.(event);
  }

  const Glyph = copied ? Check : CopyGlyph;
  return (
    <Button
      variant={variant}
      size={size}
      square={square}
      as={as}
      data-copied={copied || undefined}
      aria-label={copied ? copiedText : copyText}
      className={
        [
          className,
          classNames?.root,
          copied && variant !== 'solid' && copiedSkin,
        ]
          .filter(Boolean)
          .join(' ') || undefined
      }
      onClick={handleClick}
      {...(rest as unknown as ButtonProps<T>)}
    >
      {typeof children === 'function' ? (
        children(copied)
      ) : (
        children ?? (
          <Glyph
            x-class={[iconClass, classNames?.icon]}
            width={16}
            height={16}
            aria-hidden='true'
            focusable='false'
          />
        )
      )}
      <VisuallyHidden role="status">{copied ? copiedText : ''}</VisuallyHidden>
    </Button>
  );
}

export type { CopyButtonClassNames, CopyButtonProps };
