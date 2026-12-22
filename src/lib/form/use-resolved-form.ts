import type {FormInstance} from 'react-f0rm';

import {useContext} from 'react';
import {FormContext} from 'react-f0rm';

export function useResolvedForm<TValues extends Record<string, any> = any>(
  form: FormInstance<TValues> | undefined,
  componentName: string
): FormInstance {
  const formFromContext = useContext(FormContext);
  const resolvedForm = form ?? formFromContext;
  if (!resolvedForm) {
    throw new Error(
      `${componentName}: no form provided — pass \`form={form}\` or render inside a <FormProvider value={form}>.`
    );
  }
  return resolvedForm;
}
