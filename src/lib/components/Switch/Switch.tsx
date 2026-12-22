import type { ComponentPropsWithoutRef, Ref } from 'react';
import type { ControlOrValue } from 'react-use-control';

import { useControl } from 'react-use-control';

import { NativeBooleanField } from '../../utils/native-form';

import SwitchCore from './SwitchCore';

type SwitchProps = {
  checked?: ControlOrValue<boolean>;
  size?: 'sm' | 'md' | 'lg';
  name?: string;
  ref?: Ref<HTMLButtonElement>;
} & Omit<ComponentPropsWithoutRef<'button'>, 'type' | 'checked' | 'onChange' | 'name'>;

export default function Switch({
  checked: checkedControl,
  size,
  className,
  onClick,
  name,
  ref,
  ...rest
}: SwitchProps) {
  const [checked, setChecked] = useControl(
    checkedControl,
    false
  );

  return (
    <>
      <SwitchCore
        ref={ref}
        checked={checked}
        onChange={setChecked}
        onNativeClick={onClick}
        size={size}
        className={className}
        {...rest}
      />
      <NativeBooleanField name={name} type='checkbox' checked={checked} />
    </>
  );
}

export type { SwitchProps };
