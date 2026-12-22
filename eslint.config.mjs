import compat from 'eslint-plugin-compat';
import config from 'tools-config/eslint/type-checked';

export default [
  ...config,
  {
    files: ['**/*.{js,ts,jsx,tsx}'],
    rules: {
      'import-x/no-unresolved': 'off',
      'no-empty': ['error', { allowEmptyCatch: true }],
      'react-hooks/set-state-in-effect': 'warn',
      'react-hooks/refs': 'warn',
      'react-hooks/immutability': 'warn',
      'react-hooks/preserve-manual-memoization': 'warn',
    },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    plugins: { compat },
    settings: {
      lintAllEsApis: true,
    },
    rules: {
      'compat/compat': 'error',
    },
  },
  {
    files: ['*.mjs', 'scripts/**/*.mjs', 'mcp/**/*.mjs'],
    languageOptions: {
      globals: {
        AbortSignal: 'readonly',
        URL: 'readonly',
        console: 'readonly',
        fetch: 'readonly',
        process: 'readonly',
        setTimeout: 'readonly',
      },
    },
    rules: {
      'no-empty': ['error', { allowEmptyCatch: true }],
    },
  },
  {
    ignores: ['dist/**', 'scripts/codemods/__tests__/fixtures/**'],
  },
];
