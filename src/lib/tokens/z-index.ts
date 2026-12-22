
export const Z_INDEX_TOKENS = [
  {name: '--haze-z-local-1', label: 'Z Local 1', value: '1'},
  {name: '--haze-z-local-2', label: 'Z Local 2', value: '2'},
  {name: '--haze-z-local-3', label: 'Z Local 3', value: '3'},
  {name: '--haze-z-overlay', label: 'Z Overlay', value: '100'},
  {name: '--haze-z-overlay-fallback', label: 'Z Overlay Fallback', value: '1000'},
  {name: '--haze-z-toast', label: 'Z Toast', value: '9999'},
] as const;

export function zIndexDeclarations(): string {
  return Z_INDEX_TOKENS.map((token) => `${token.name}: ${token.value};`).join('\n');
}
