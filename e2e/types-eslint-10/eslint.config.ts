import packageJson from 'eslint-plugin-package-json';
import { defineConfig } from 'eslint/config';

export default defineConfig([
  // Shared configs
  {
    extends: [packageJson.configs.recommended, packageJson.configs.stylistic],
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
]);
