import type {
  ComponentPropsWithoutRef,
  ComponentType,
  ReactNode
} from 'react';

import type {
  FieldError,
  FieldPath,
  FieldRules,
  Name,
  Path,
  PathSegments,
  ValidationMode,
  FormInstance,
  PathValueOf
} from 'react-f0rm';


import {useId} from 'react';
import {useField} from 'react-f0rm';

import {useResolvedForm} from './use-resolved-form';

import {
  controlColumn,
  errorText,
  item,
  itemHorizontal,
  itemInline,
  labelColumn,
  labelText
} from './form-item-styles';


export type FieldValidator<
  TValues extends Record<string, any> = any,
  P extends FieldPath<TValues> | Name = Name
> = (
  value: PathValueOf<TValues, P>,
  meta: {form: FormInstance; path: Path; signal: AbortSignal}
) =>
  | string
  | FieldError
  | (string | FieldError)[]
  | undefined
  | Promise<string | FieldError | (string | FieldError)[] | undefined>;

export type FormItemBinding<TValues, P extends FieldPath<TValues> | Name> = {
  id: string;
  errorId: string;
  invalid: boolean;
  errors: FieldError[];
  onBlur: () => void;
  value: PathValueOf<TValues, P>;
  onChange: (next: PathValueOf<TValues, P>) => void;
  focusRef: (el: any) => void;
};

export type FormItemAsProps = {
  as?: ComponentType<any>;
  asProps?: Record<string, any>;
  eventToValue?: (e: any) => any;
  valueToProps?: (value: any) => Record<string, any>;
};

export type FormItemRawElement = 'input' | 'textarea' | 'select';

export type FormItemRawElementBinding<
  TRawElement extends FormItemRawElement = FormItemRawElement
> = {
  element: TRawElement;
  eventToValue: (e: any) => any;
};

export type FormItemClassNames = {
  root?: string;
  label?: string;
  control?: string;
  controlColumn?: string;
  error?: string;
};

export type FormItemOwnProps<
  TValues extends Record<string, any> = any,
  P extends FieldPath<TValues> | Name = Name
> = {
  form?: FormInstance<TValues>;
  name: P;
  label?: ReactNode;
  layout?: 'vertical' | 'horizontal' | 'inline';
  labelWidth?: number | string;
  labelAlign?: 'left' | 'right';
  validate?: FieldValidator<TValues, P>;
  mode?: ValidationMode;
  validateDebounce?: number;
  delayError?: number;
  rules?: FieldRules;
  renderError?: (error: string, id: string) => ReactNode;
  classNames?: FormItemClassNames;
  className?: string;
};

type FormItemWiredProps = {
  id?: unknown;
  ref?: unknown;
  className?: unknown;
  onBlur?: unknown;
  onChange?: unknown;
  value?: unknown;
  checked?: unknown;
  'aria-invalid'?: unknown;
  'aria-describedby'?: unknown;
};

type FormItemReservedProps<
  TValues extends Record<string, any> = any,
  P extends FieldPath<TValues> | Name = Name
> =
  | keyof FormItemOwnProps<TValues, P>
  | keyof FormItemAsProps
  | keyof FormItemWiredProps
  | 'input';

export type FormItemProps<
  TValues extends Record<string, any> = any,
  P extends FieldPath<TValues> | Name = Name,
  // eslint-disable-next-line @typescript-eslint/no-generated-empty-object-type
  TInputProps extends Record<string, any> = Record<never, never>,
  TRawElement extends FormItemRawElement = never
> = FormItemOwnProps<TValues, P> &
  Omit<FormItemAsProps, 'eventToValue'> & {
    input?: ComponentType<TInputProps> | FormItemRawElementBinding<TRawElement>;
  } &
  ([TRawElement] extends [never]
    ? Omit<TInputProps, FormItemReservedProps<TValues, P>>
    : Omit<ComponentPropsWithoutRef<TRawElement>, FormItemReservedProps<TValues, P>>) &
  (
    | {
        as: ComponentType<any>;
        input?: never;
        children?: never;
        eventToValue?: FormItemAsProps['eventToValue'];
      }
    | {
        as?: undefined;
        input: ComponentType<TInputProps>;
        eventToValue?: FormItemAsProps['eventToValue'];
        children?: 'children' extends keyof TInputProps
          ? TInputProps['children']
          : undefined;
      }
    | {
        as?: undefined;
        input: FormItemRawElementBinding<TRawElement>;
        eventToValue?: never;
        children?: ReactNode;
      }
    | {
        as?: undefined;
        input?: undefined;
        eventToValue?: never;
        children: (binding: FormItemBinding<TValues, P>) => ReactNode;
      }
  );

export default function FormItem<
  TValues extends Record<string, any> = any,
  P extends FieldPath<TValues> | Name = Name,
  // eslint-disable-next-line @typescript-eslint/no-generated-empty-object-type
  TInputProps extends Record<string, any> = Record<never, never>,
  TRawElement extends FormItemRawElement = never
>({
  form,
  name,
  label,
  layout = 'vertical',
  labelWidth,
  labelAlign = 'right',
  validate,
  mode,
  validateDebounce,
  delayError,
  rules,
  className,
  classNames,
  renderError,
  as: As,
  asProps,
  input: Input,
  eventToValue,
  valueToProps,
  children,
  ...inputProps
}: FormItemProps<TValues, P, TInputProps, TRawElement>) {
  const generatedId = useId();
  const id = `haze-field-${generatedId}`;
  const errorId = `${id}-error`;

  const resolvedForm = useResolvedForm(form, 'FormItem');

  const {value, onChange, onBlur, errors, focusRef} = useField<
    TValues,
    FieldPath<TValues> | PathSegments
  >({
    form: resolvedForm,
    name: name as FieldPath<TValues> | PathSegments,
    validate: validate as FieldValidator<TValues, FieldPath<TValues> | PathSegments>,
    mode,
    validateDebounce,
    delayError,
    rules
  });
  const invalid = errors.length > 0;

  const rawBinding =
    Input && typeof Input === 'object' && 'element' in Input
      ? (Input as FormItemRawElementBinding)
      : undefined;

  const targetValue = (e: {target?: {value?: unknown}}) => e.target?.value;
  const toValue: (e: any) => any =
    rawBinding?.eventToValue ??
    eventToValue ??
    (rawBinding ? targetValue : (e: unknown) => e);

  if (Input && typeof children === 'function') {
    throw new Error(
      'FormItem: `input` and the render-prop `children` are mutually exclusive — the input component is wired declaratively; remove the render-prop.'
    );
  }

  const InputComponent = (
    rawBinding ? rawBinding.element : Input
  ) as
    | ComponentType<Record<string, any> & {ref?: unknown}>
    | FormItemRawElement
    | undefined;

  const horizontal = layout === 'horizontal';
  const labelStyle = horizontal
    ? {
        width: typeof labelWidth === 'number' ? `${labelWidth}px` : labelWidth,
        textAlign: labelAlign
      }
    : undefined;

  const controlClassName = As
    ? [
        typeof asProps?.className === 'string' ? asProps.className : undefined,
        classNames?.control,
      ]
        .filter(Boolean)
        .join(' ') || undefined
    : classNames?.control;

  const labelNode = label !== undefined && (
    <label
      data-slot='label'
      x-class={[labelText, horizontal && labelColumn, classNames?.label]}
      htmlFor={id}
      style={labelStyle}
    >
      {label}
    </label>
  );

  const wiredProps: Record<string, any> = {
    id,
    'aria-invalid': invalid || undefined,
    'aria-describedby': invalid ? errorId : undefined,
    className: controlClassName,
    ref: focusRef,
    onBlur,
    onChange: (e: any) => onChange(toValue(e) as PathValueOf<TValues, P>),
    ...(valueToProps ? valueToProps(value) : {value}),
  };

  const control = InputComponent ? (
    <InputComponent {...(inputProps as Record<string, any>)} {...wiredProps}>
      {children as ReactNode}
    </InputComponent>
  ) : As ? (
    <As {...asProps} {...wiredProps} />
  ) : (
    (children as (binding: FormItemBinding<TValues, P>) => ReactNode)({
      id,
      errorId,
      invalid,
      errors,
      onBlur,
      value: value as PathValueOf<TValues, P>,
      onChange,
      focusRef
    })
  );

  const errorNode = invalid && (
    <span
      id={errorId}
      role='alert'
      data-slot='error'
      x-class={[errorText, classNames?.error]}
    >
      {renderError
        ? renderError(errors[0]!.message, errorId)
        : errors[0]!.message}
    </span>
  );

  if (horizontal) {
    return (
      <div data-slot='form-item' x-class={[itemHorizontal, className, classNames?.root]}>
        {labelNode}
        <div data-slot='control-column' x-class={[controlColumn, classNames?.controlColumn]}>
          {control}
          {errorNode}
        </div>
      </div>
    );
  }

  return (
    <div
      data-slot='form-item'
      x-class={[layout === 'inline' ? itemInline : item, className, classNames?.root]}
    >
      {labelNode}
      {control}
      {errorNode}
    </div>
  );
}
