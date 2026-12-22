
type DeprecationKey = string;

const warned = new Set<DeprecationKey>();

const isProductionBuild = (): boolean =>
  typeof process !== 'undefined' && process.env.NODE_ENV === 'production';

export function warnDeprecated(key: DeprecationKey, message: string): void {
  if (isProductionBuild()) return;
  if (warned.has(key)) return;
  warned.add(key);
  console.warn(`[haze-ui] ${message}`);
}
