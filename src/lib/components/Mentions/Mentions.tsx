import type { ComponentPropsWithoutRef, Ref } from 'react';
import type { ControlOrValue } from 'react-use-control';

import type { MentionsOption } from './MentionsCore';

import { useControlledValue } from '../../utils/use-controlled-value';

import MentionsCore from './MentionsCore';

type MentionsProps = {
  value?: ControlOrValue<string>;
  onChange?: (value: string) => void;
  options: MentionsOption[];
  trigger?: string;
  placeholder?: string;
  className?: string;
  ref?: Ref<HTMLTextAreaElement>;
} & Omit<
  ComponentPropsWithoutRef<'textarea'>,
  'value' | 'onChange' | 'placeholder' | 'className' | 'style'
>;

export default function Mentions({
  value: valueControl,
  onChange,
  ref,
  ...rest
}: MentionsProps) {
  const [value, commit] = useControlledValue(valueControl, '', onChange);

  return (
    <MentionsCore
      ref={ref}
      value={value}
      onChange={commit}
      {...rest}
    />
  );
}

export type { MentionsProps };
