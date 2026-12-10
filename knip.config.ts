import type { KnipConfiguration } from 'knip';

const config: KnipConfiguration = {
  entry: ['src/**/*.test.*'],
  ignoreDependencies: ['@eslint/json'],
  ignoreExportsUsedInFile: { interface: true, type: true },
  ignoreUnresolved: ['^~/'],
  project: ['src/**/*.ts!', '!src/tests/rules/ruleTester.ts!'],
};

export default config;
