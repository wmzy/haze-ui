import type { Ref } from 'react';
import type { ControlOrValue } from 'react-use-control';

import type { SegmentedOption } from './SegmentedCore';

import { useControlledValue } from '../../utils/use-controlled-value';
import { NativeHiddenFields } from '../../utils/native-form';

import SegmentedCore from './SegmentedCore';

type SegmentedProps = {
  options: SegmentedOption[];
  value?: ControlOrValue<string>;
  onChange?: (value: string) => void;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  name?: string;
  ref?: Ref<HTMLButtonElement>;
};

export default function Segmented({
  options,
  value: valueControl,
  onChange,
  size,
  className,
  name,
  ref,
}: SegmentedProps) {
  const [value, commit] = useControlledValue(valueControl, '', onChange);

  return (
    <>
      <SegmentedCore
        ref={ref}
        options={options}
        value={value}
        onChange={commit}
        size={size}
        className={className}
      />
      <NativeHiddenFields name={name} values={[value]} skipEmpty />
    </>
  );
}

export type { SegmentedProps, SegmentedOption };
