import { srOnly } from './sr-only';


type NativeBooleanFieldProps = {
  name?: string;
  type: 'checkbox' | 'radio';
  value?: string;
  checked: boolean;
};

export function NativeBooleanField({
  name,
  type,
  value,
  checked,
}: NativeBooleanFieldProps) {
  if (!name) return null;
  return (
    <input
      type={type}
      name={name}
      value={value}
      checked={checked}
      readOnly
      tabIndex={-1}
      aria-hidden='true'
      data-slot='native-input'
      x-class={[srOnly]}
    />
  );
}

type NativeHiddenFieldsProps = {
  name?: string;
  values: readonly (string | number)[];
  skipEmpty?: boolean;
};

export function NativeHiddenFields({
  name,
  values,
  skipEmpty = false,
}: NativeHiddenFieldsProps) {
  if (!name) return null;
  const emitted = skipEmpty ? values.filter((entry) => entry !== '') : values;
  return (
    <>
      {emitted.map((entry, index) => (
        <input
          key={`${index}:${String(entry)}`}
          type='hidden'
          name={name}
          value={String(entry)}
          data-slot='native-input'
        />
      ))}
    </>
  );
}

export type { NativeBooleanFieldProps, NativeHiddenFieldsProps };
