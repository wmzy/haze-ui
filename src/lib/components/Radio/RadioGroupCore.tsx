import type { ReactNode, Ref } from 'react';

import { css } from '@linaria/core';
import { useCallback, useEffect, useId, useRef } from 'react';

import { useCallbackRef } from '../../utils/refs';

import { RadioProvider } from './RadioContext';

type RadioGroupCoreProps = {
  value: string;
  onChange: (value: string) => void;
  name?: string;
  className?: string;
  children: ReactNode;
  ref?: Ref<HTMLInputElement>;
};

const base = css`
  display: flex;
  flex-direction: column;
  gap: var(--haze-space-2);
  border: none;
  padding: 0;
  margin: 0;
`;

function radioFocusTarget(
  node: HTMLFieldSetElement | null
): HTMLInputElement | null {
  return (
    node?.querySelector<HTMLInputElement>('input:checked') ??
    node?.querySelector<HTMLInputElement>('input') ??
    null
  );
}

export default function RadioGroupCore({
  value,
  onChange,
  name,
  className,
  children,
  ref,
}: RadioGroupCoreProps) {
  const autoName = useId();
  const fieldsetRef = useRef<HTMLFieldSetElement>(null);
  const attachRadio = useCallbackRef(ref);
  const setFieldsetRef = useCallback(
    (node: HTMLFieldSetElement | null) => {
      fieldsetRef.current = node;
      attachRadio(radioFocusTarget(node));
    },
    [attachRadio]
  );

  useEffect(() => {
    attachRadio(radioFocusTarget(fieldsetRef.current));
  }, [value, attachRadio]);

  return (
    <fieldset data-slot='radio-group' ref={setFieldsetRef} x-class={[base, className]}>
      <RadioProvider value={{ name: name ?? autoName, value, setValue: onChange }}>
        {children}
      </RadioProvider>
    </fieldset>
  );
}

export type { RadioGroupCoreProps };
