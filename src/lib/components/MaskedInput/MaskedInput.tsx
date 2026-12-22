import type { ComponentPropsWithoutRef, ReactNode, Ref } from 'react';
import type { ControlOrValue } from 'react-use-control';

import { useControl } from 'react-use-control';

import MaskedInputCore from './MaskedInputCore';

type MaskedInputProps = {
  value?: ControlOrValue<string>;
  mask: string;
  size?: 'sm' | 'md' | 'lg';
  leftSection?: ReactNode;
  rightSection?: ReactNode;
  ref?: Ref<HTMLInputElement>;
} & Omit<ComponentPropsWithoutRef<'input'>, 'value' | 'size'>;

export default function MaskedInput({
  value: valueControl,
  mask,
  size,
  className,
  leftSection,
  rightSection,
  onChange,
  ref,
  ...rest
}: MaskedInputProps) {
  const [value, setValue] = useControl(valueControl, '');

  return (
    <MaskedInputCore
      ref={ref}
      value={value}
      onChange={setValue}
      onNativeChange={onChange}
      mask={mask}
      size={size}
      className={className}
      leftSection={leftSection}
      rightSection={rightSection}
      {...rest}
    />
  );
}

export type { MaskedInputProps };
