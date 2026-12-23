import type { ComponentPropsWithoutRef, Ref } from 'react';
import type { ControlOrValue } from 'react-use-control';
import type { CountryCode } from 'libphonenumber-js';

import type { SelectOption } from '../Select';

import { useContext, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useControl } from 'react-use-control';
import {
  getCountries,
  getCountryCallingCode,
  parsePhoneNumberFromString,
} from 'libphonenumber-js';

import InputCore from '../Input/InputCore';
import { VisuallyHidden } from '../VisuallyHidden';
import { LocaleContext } from '../LocaleProvider/LocaleContext';
import { useStrings } from '../LocaleProvider';
import { Select } from '../Select';

import { isValidPhone } from './phone-number';
import { countrySelect, root, row } from './phone-input-styles';

function toE164(display: string, country: CountryCode): string {
  const digits = display.replace(/\D/g, '');
  return digits ? `+${getCountryCallingCode(country)}${digits}` : '';
}

function nationalPart(value: string, country: CountryCode): string {
  if (!value) return '';
  const prefix = `+${getCountryCallingCode(country)}`;
  if (value === prefix) return '';
  if (value.startsWith(prefix)) return value.slice(prefix.length);
  const parsed = parsePhoneNumberFromString(value);
  return parsed ? parsed.nationalNumber : value.replace(/^\+/, '');
}

function regionNamer(locale: string | undefined) {
  let names: Intl.DisplayNames | undefined;
  try {
    names = new Intl.DisplayNames([locale ?? 'en'], { type: 'region' });
  } catch {
    names = undefined;
  }
  return (code: CountryCode): string => {
    try {
      return names?.of(code) ?? code;
    } catch {
      return code;
    }
  };
}

function buildCountryOptions(
  locale: string | undefined
): SelectOption<CountryCode>[] {
  const nameOf = regionNamer(locale);
  return getCountries()
    .map((code) => ({
      code,
      name: nameOf(code),
      label: `+${getCountryCallingCode(code)} ${nameOf(code)}`,
    }))
    .sort((a, b) => a.name.localeCompare(b.name, locale))
    .map(({ code, label }) => ({ value: code, label }));
}

type PhoneInputProps = {
  value?: ControlOrValue<string>;
  country?: ControlOrValue<CountryCode>;
  onCountryChange?: (country: CountryCode) => void;
  onChange?: (value: string) => void;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  ref?: Ref<HTMLInputElement>;
} & Omit<ComponentPropsWithoutRef<'input'>, 'value' | 'onChange' | 'size'>;

export default function PhoneInput({
  value: valueControl,
  country: countryControl,
  onCountryChange,
  onChange,
  size,
  className,
  disabled,
  placeholder,
  'aria-describedby': ariaDescribedBy,
  ref,
  ...rest
}: PhoneInputProps) {
  const strings = useStrings('phoneInput');
  const locale = useContext(LocaleContext)?.locale;
  const hintId = useId();

  const [value, setValue] = useControl(valueControl, '');
  const [country, setCountry, countryCtrl] = useControl<CountryCode>(
    countryControl,
    'US'
  );

  const options = useMemo(() => buildCountryOptions(locale), [locale]);

  const [display, setDisplay] = useState(() => nationalPart(value, country));
  const emittedRef = useRef<string | null>(null);

  useLayoutEffect(() => {
    if (emittedRef.current === value) return;
    emittedRef.current = value;
    const parsed = value ? parsePhoneNumberFromString(value) : undefined;
    if (parsed?.country && parsed.country !== country) {
      setCountry(parsed.country);
      onCountryChange?.(parsed.country);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- controlled value -> local typing buffer sync; layout effect prevents a visible flicker before paint.
      setDisplay(parsed.nationalNumber);
      return;
    }
    setDisplay(nationalPart(value, country));
  }, [value, country, setCountry, onCountryChange]);

  const commitValue = (next: string) => {
    emittedRef.current = next;
    setValue(next);
    onChange?.(next);
  };

  const handleCountryChange = (next: CountryCode | CountryCode[]) => {
    const code = Array.isArray(next) ? next[0] : next;
    if (!code || code === country) return;
    setCountry(code);
    onCountryChange?.(code);
    const e164 = toE164(display, code);
    if (e164) commitValue(e164);
  };

  const invalid = value !== '' && !isValidPhone(value, country);
  const describedBy =
    [ariaDescribedBy, invalid ? hintId : undefined].filter(Boolean).join(' ') ||
    undefined;

  return (
    <div data-slot='phone-input' x-class={[root, className]}>
      <div data-slot='field' x-class={[row]}>
        <Select
          className={countrySelect}
          value={countryCtrl}
          onValuesChange={handleCountryChange}
          options={options}
          size={size}
          disabled={disabled}
          aria-label={strings.countryLabel}
        />
        <InputCore
          ref={ref}
          value={display}
          onChange={(next) => {
            setDisplay(next);
            commitValue(toE164(next, country));
          }}
          size={size}
          disabled={disabled}
          placeholder={placeholder ?? strings.placeholder}
          inputMode='tel'
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          {...rest}
        />
      </div>
      {invalid && (
        <VisuallyHidden role='status' id={hintId}>
          {strings.invalid}
        </VisuallyHidden>
      )}
    </div>
  );
}

export type { PhoneInputProps };
