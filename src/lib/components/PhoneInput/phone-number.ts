import type { CountryCode } from 'libphonenumber-js';

import { isValidPhoneNumber } from 'libphonenumber-js';

export function isValidPhone(value: string, country?: CountryCode): boolean {
  if (!value) return false;
  return isValidPhoneNumber(value, country);
}
