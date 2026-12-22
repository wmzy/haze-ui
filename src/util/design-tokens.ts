import type {TokenDef} from '@/lib';

type DesignTokenNode = {
  $value: string;
  $type: string;
  $extensions: {
    'haze-ui.css-var': string;
  };
};

type DesignTokensFile = Record<string, Record<string, DesignTokenNode>>;

type ToDesignTokensOptions = {
  theme?: 'light' | 'dark';
};

const CATEGORY_GROUPS: Record<TokenDef['category'], string> = {
  color: 'color',
  typography: 'font',
  spacing: 'spacing',
  radius: 'dimension',
  shadow: 'shadow',
  'z-index': 'z-index',
};

const TOKEN_TYPES: Record<TokenDef['type'], string> = {
  color: 'color',
  size: 'dimension',
  font: 'fontFamily',
  number: 'number',
  shadow: 'shadow',
};

function tokenKey(name: string): string {
  return name.replace(/^--haze-/, '');
}

function toDesignTokens(
  registry: TokenDef[],
  {theme = 'light'}: ToDesignTokensOptions = {},
): DesignTokensFile {
  const file: DesignTokensFile = {};
  for (const token of registry) {
    const group = (file[CATEGORY_GROUPS[token.category]] ??= {});
    group[tokenKey(token.name)] = {
      $value: theme === 'dark' ? token.dark : token.light,
      $type: TOKEN_TYPES[token.type],
      $extensions: {'haze-ui.css-var': token.name},
    };
  }
  return file;
}

export {toDesignTokens};
export type {DesignTokensFile, DesignTokenNode, ToDesignTokensOptions};
