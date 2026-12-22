import type { Ref } from 'react';
import type { ControlOrValue } from 'react-use-control';

import { useControlledValue } from '../../utils/use-controlled-value';
import { NativeHiddenFields } from '../../utils/native-form';

import RatingCore from './RatingCore';

type RatingProps = {
  value?: ControlOrValue<number>;
  count?: number;
  allowHalf?: boolean;
  onChange?: (value: number) => void;
  className?: string;
  name?: string;
  ref?: Ref<HTMLSpanElement>;
};

export default function Rating({
  value: valueControl,
  count,
  allowHalf,
  onChange,
  className,
  name,
  ref,
}: RatingProps) {
  const [value, commit] = useControlledValue(valueControl, 0, onChange);

  return (
    <>
      <RatingCore
        ref={ref}
        value={value}
        onChange={commit}
        count={count}
        allowHalf={allowHalf}
        className={className}
      />
      <NativeHiddenFields
        name={name}
        values={value === 0 ? [] : [value]}
      />
    </>
  );
}

export type { RatingProps };
