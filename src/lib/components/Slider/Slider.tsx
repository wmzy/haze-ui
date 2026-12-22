import type { ComponentPropsWithoutRef, ReactNode, Ref } from 'react';
import type { ControlOrValue } from 'react-use-control';

import { useControl } from 'react-use-control';

import SliderCore, { numberOr } from './SliderCore';

type SliderProps = {
  value?: ControlOrValue<number | [number, number]>;
  range?: boolean;
  onValuesChange?: (value: number | [number, number]) => void;
  'aria-label'?: string | [string, string];
  tooltip?: boolean;
  tooltipFormatter?: (value: number) => ReactNode;
  marks?: Record<number, ReactNode>;
  vertical?: boolean;
  step?: number | null;
  ref?: Ref<HTMLInputElement>;
} & Omit<
  ComponentPropsWithoutRef<'input'>,
  'type' | 'value' | 'aria-label' | 'step'
>;

export default function Slider({
  value: valueControl,
  range = false,
  className,
  onChange,
  onValuesChange,
  ref,
  ...rest
}: SliderProps) {
  const rangeDefault: [number, number] = [
    numberOr(rest.min, 0),
    numberOr(rest.max, 100),
  ];
  const [value, setValue] = useControl<number | [number, number]>(
    valueControl,
    range ? rangeDefault : 50
  );

  const handleValueChange = (next: number | [number, number]) => {
    setValue(next);
    onValuesChange?.(next);
  };

  return (
    <SliderCore
      ref={ref}
      value={value}
      onChange={handleValueChange}
      onNativeChange={onChange}
      range={range}
      className={className}
      {...rest}
    />
  );
}

export type { SliderProps };
