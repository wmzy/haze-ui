import type {ReactNode} from 'react';

import type {
  FieldPath,
  FieldRules,
  FormInstance,
  Name,
  PathValueOf
} from 'react-f0rm';

import {useCallback, useMemo} from 'react';
import {
  getValue,
  getValues,
  setValue,
  useFieldArray
} from 'react-f0rm';

import {toSegments} from './path';
import {useResolvedForm} from './use-resolved-form';

export type FormListField<K extends string = 'id'> = {
  id: string;
  index: number;
} & Record<K, string>;

export type FormListBinding<K extends string = 'id'> = {
  fields: FormListField<K>[];
  append: (value: any) => void;
  prepend: (value: any) => void;
  insert: (index: number, value: any) => void;
  remove: (index: number) => void;
  swap: (from: number, to: number) => void;
  move: (from: number, to: number) => void;
  replace: (values: any[]) => void;
  update: (index: number, value: any) => void;
};

export type FormListProps<
  TValues extends Record<string, any> = any,
  P extends FieldPath<TValues> | Name = Name,
  K extends string = 'id'
> = {
  form?: FormInstance<TValues>;
  name: P;
  keyName?: K;
  rules?: FieldRules;
  shouldUnregister?: boolean;
  className?: string;
  children: (binding: FormListBinding<K>) => ReactNode;
};

export default function FormList<
  TValues extends Record<string, any> = any,
  P extends FieldPath<TValues> | Name = Name,
  K extends string = 'id'
>({
  form,
  name,
  keyName,
  rules,
  shouldUnregister,
  className,
  children
}: FormListProps<TValues, P, K>) {
  const resolvedForm = useResolvedForm(form, 'FormList');

  const raw = useFieldArray({
    form: resolvedForm,
    name,
    keyName,
    rules,
    shouldUnregister
  });

  const materialize = useCallback(() => {
    const merged = getValues(resolvedForm) as TValues;
    const branch: unknown = toSegments(name).reduce<unknown>(
      (node, segment) =>
        node == null || typeof node !== 'object'
          ? undefined
          : (node as Record<string, unknown>)[segment],
      merged
    );
    if (!Array.isArray(branch)) return;
    if (branch === getValue(resolvedForm, name)) return;
    setValue(resolvedForm, name, branch as PathValueOf<TValues, P>);
  }, [resolvedForm, name]);

  const binding = useMemo<FormListBinding<K>>(() => {
    const wrapped = <A extends unknown[]>(op: (...args: A) => void) =>
      (...args: A) => {
        materialize();
        op(...args);
      };
    return {
      ...raw,
      append: wrapped(raw.append),
      prepend: wrapped(raw.prepend),
      insert: wrapped(raw.insert),
      remove: wrapped(raw.remove),
      swap: wrapped(raw.swap),
      move: wrapped(raw.move),
      update: wrapped(raw.update)
    };
  }, [
    materialize,
    raw.fields,
    raw.replace,
    raw.append,
    raw.prepend,
    raw.insert,
    raw.remove,
    raw.swap,
    raw.move,
    raw.update
  ]);

  return <div x-class={className}>{children(binding)}</div>;
}
