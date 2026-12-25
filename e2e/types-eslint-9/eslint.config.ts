import type { Linter } from 'eslint';
import packageJson from 'eslint-plugin-package-json';

// This project is pinned to the minimum version of ESLint that we support, which
// doesn't have `defineConfig` (added in v9.22.0).
const config: Linter.Config[] = [
  // Shared configs
  {
    ...packageJson.configs.recommended,
    files: ['package.json'],
  },
  {
    ...packageJson.configs.stylistic,
    files: ['package.json'],
  },
  // Direct registration. Only this form checks that the plugin itself is
  // assignable to ESLint's plugin type; the shared configs don't cover that.
  {
    files: ['package.json'],
    plugins: {
      'package-json': packageJson,
    },
    rules: {
      'package-json/require-name': 'error',
    },
  },
];

export default config;
