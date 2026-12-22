import type { ComponentPropsWithoutRef, ReactNode } from 'react';

type OptionGroupProps = {
  label: string;
  children: ReactNode;
} & Omit<ComponentPropsWithoutRef<'optgroup'>, 'label'>;

export default function OptionGroup({ label, children, ...rest }: OptionGroupProps) {
  return (
    <optgroup label={label} data-slot='group' {...rest}>
      {children}
    </optgroup>
  );
}

export type { OptionGroupProps };
