import type {
  ComponentPropsWithRef,
  ComponentPropsWithoutRef,
  ElementType,
  MouseEvent,
  ReactNode,
} from 'react';

import { focusRingVisible } from '../../utils/focus-ring';

import { fab, shapes, variants, anchored, iconBox, descBox } from './float-button-styles';
import { PlusGlyph } from './float-button-glyphs';
import { useFloatButtonGroup } from './float-button-context';

type FloatButtonOwnProps = {
  icon?: ReactNode;
  description?: ReactNode;
  shape?: 'circle' | 'square';
  variant?: 'solid' | 'outline' | 'ghost';
  href?: string;
  onClick?: (event: MouseEvent<HTMLElement>) => void;
};

type FloatButtonProps<T extends ElementType = 'button'> = FloatButtonOwnProps & {
  as?: T;
} & Omit<ComponentPropsWithRef<T>, keyof FloatButtonOwnProps | 'as' | 'type'> &
  Omit<ComponentPropsWithoutRef<'a'>, keyof FloatButtonOwnProps | 'children' | 'type' | 'onClick' | 'className'>;

export default function FloatButton<T extends ElementType = 'button'>({
  icon,
  description,
  shape = 'circle',
  variant = 'solid',
  href,
  as,
  className,
  onClick,
  ...rest
}: FloatButtonProps<T>) {
  const group = useFloatButtonGroup();

  const Tag = (as ?? (href != null ? 'a' : 'button'));
  const isNativeButton = as !== undefined ? as === 'button' : href == null;

  const content = (
    <>
      <span data-slot='icon' x-class={[iconBox]} aria-hidden='true'>
        {icon ?? <PlusGlyph />}
      </span>
      {description != null && <span data-slot='description' x-class={[descBox]}>{description}</span>}
    </>
  );

  const classes = [fab, focusRingVisible, shapes[shape], variants[variant], !group && anchored, className];

  return (
    <Tag
      {...(isNativeButton ? { type: 'button' as const } : {})}
      href={href}
      data-slot='float-button'
      x-class={classes}
      {...rest}
      onClick={(event: MouseEvent<HTMLElement>) => {
        onClick?.(event);
        group?.closeMenu();
      }}
    >
      {content}
    </Tag>
  );
}

export type { FloatButtonOwnProps, FloatButtonProps };
