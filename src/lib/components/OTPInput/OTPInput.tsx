import type { Ref } from 'react';
import type { ControlOrValue } from 'react-use-control';

import { useControlledValue } from '../../utils/use-controlled-value';
import { NativeHiddenFields } from '../../utils/native-form';

import OTPInputCore from './OTPInputCore';

type OTPInputProps = {
  length?: number;
  value?: ControlOrValue<string>;
  onChange?: (value: string) => void;
  className?: string;
  name?: string;
  ref?: Ref<HTMLInputElement>;
};

export default function OTPInput({
  length,
  value: valueControl,
  onChange,
  className,
  name,
  ref,
}: OTPInputProps) {
  const [value, commit] = useControlledValue(valueControl, '', onChange);

  return (
    <>
      <OTPInputCore
        ref={ref}
        length={length}
        value={value}
        onChange={commit}
        className={className}
      />
      <NativeHiddenFields name={name} values={[value]} skipEmpty />
    </>
  );
}

export type { OTPInputProps };
