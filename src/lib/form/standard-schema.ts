import type {StandardSchemaV1} from 'react-f0rm/resolvers/standard-schema';

import type {FormValidateFn} from 'react-f0rm';

import {VALIDATION_OUTCOME} from 'react-f0rm';
import {
  hasStandardProps,
  standardSchemaFormValidator as f0rmStandardSchemaFormValidator,
  standardSchemaResolver
} from 'react-f0rm/resolvers/standard-schema';

export {hasStandardProps, standardSchemaResolver};
export type {StandardSchemaV1} from 'react-f0rm/resolvers/standard-schema';

export function standardSchemaFormValidator<T extends Record<string, any>>(
  schema: StandardSchemaV1<T, any>
): FormValidateFn<T> {
  const validate = f0rmStandardSchemaFormValidator(schema);
  return async (values) => {
    const result = await validate(values);
    const symbols: symbol[] = Object.getOwnPropertySymbols(result);
    const branded = symbols.includes(VALIDATION_OUTCOME);
    if (symbols.length === 0 || branded) return result;
    return {...result, [VALIDATION_OUTCOME]: true};
  };
}
