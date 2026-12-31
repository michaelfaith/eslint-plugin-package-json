import jsonPlugin from '@eslint/json';
import { ESLint, RuleTester as EslintRuleTester } from 'eslint';
import * as jsoncESLintParser from 'jsonc-eslint-parser';
import { isGreaterThanOrEqual } from 'verkit';
import * as vitest from 'vitest';

import type { RuleModule } from '../../createRule.ts';

export type RuleTester = EslintRuleTester & {
  run: RuleTesterRun;
};

export type RuleTesterRun = (
  name: string,
  rule: RuleModule,
  tests: {
    invalid?: EslintRuleTester.InvalidTestCase[] | undefined;
    valid?: (EslintRuleTester.ValidTestCase | string)[] | undefined;
  },
) => void;

EslintRuleTester.describe = vitest.describe;
EslintRuleTester.it = vitest.it;
EslintRuleTester.itOnly = vitest.it.only;

export const legacyRuleTester = new EslintRuleTester({
  languageOptions: { parser: jsoncESLintParser },
}) as RuleTester;

// eslint-disable-next-line @typescript-eslint/unbound-method -- ruleTester.run is overridden below, so we need to keep a reference to the original method
const originalLegacyRun = legacyRuleTester.run;

legacyRuleTester.run = (name, rule, tests) => {
  originalLegacyRun.call(legacyRuleTester, name, rule as RuleModule, {
    // Assertion options were added in ESLint v10.
    // Remove when v9 support is dropped.
    ...(isGreaterThanOrEqual(ESLint.version, '10.0.0') && {
      assertionOptions: {
        requireData: true,
        requireLocation: true,
        requireMessage: true,
      },
    }),
    invalid: tests.invalid?.map((test) => ({
      filename: 'package.json',
      ...test,
    })),
    valid: tests.valid?.map((test) => ({
      filename: 'package.json',
      ...(typeof test === 'string' ? { code: test } : { ...test }),
    })),
  });
};

export const ruleTester = new EslintRuleTester({
  language: 'json/json',
  plugins: { json: jsonPlugin },
}) as RuleTester;

// eslint-disable-next-line @typescript-eslint/unbound-method -- ruleTester.run is overridden below, so we need to keep a reference to the original method
const originalRun = ruleTester.run;

ruleTester.run = (name, rule, tests) => {
  originalRun.call(ruleTester, name, rule as RuleModule, {
    // Assertion options were added in ESLint v10.
    // Remove when v9 support is dropped.
    ...(isGreaterThanOrEqual(ESLint.version, '10.0.0') && {
      assertionOptions: {
        requireData: true,
        requireLocation: true,
        requireMessage: true,
      },
    }),
    invalid: tests.invalid?.map((test) => ({
      filename: 'package.json',
      ...test,
    })),
    valid: tests.valid?.map((test) => ({
      filename: 'package.json',
      ...(typeof test === 'string' ? { code: test } : { ...test }),
    })),
  });
};
