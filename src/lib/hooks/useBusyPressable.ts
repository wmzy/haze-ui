export function useBusyPressable(
  busy?: boolean,
  disabled?: boolean,
): {
  disabled: boolean;
  'aria-busy': true | undefined;
} {
  return {
    disabled: Boolean(disabled) || Boolean(busy),
    'aria-busy': busy || undefined,
  };
}
