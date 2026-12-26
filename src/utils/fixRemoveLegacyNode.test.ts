import { Linter, type Rule } from 'eslint';
import type { AST } from 'jsonc-eslint-parser';
import * as jsoncESLintParser from 'jsonc-eslint-parser';
import { describe, expect, it } from 'vitest';

import { fixRemoveLegacyNode } from './fixRemoveLegacyNode.ts';

/** Removes the property with the key `remove`, or array element with the value `remove` */
const removeFrom = (code: string) => {
  const report = (context: Rule.RuleContext, node: AST.JSONNode) => {
    context.report({ fix: fixRemoveLegacyNode(context, node), message: 'remove', node });
  };
  const rule: Rule.RuleModule = {
    create: (context) => ({
      'JSONArrayExpression > JSONLiteral[value=remove]'(node: AST.JSONLiteral) {
        report(context, node);
      },
      'JSONProperty[key.value=remove]'(node: AST.JSONProperty) {
        report(context, node);
      },
    }),
    meta: { fixable: 'code' },
  };

  const { fixed, messages, output } = new Linter().verifyAndFix(
    code,
    {
      files: ['**/*.json'],
      languageOptions: { parser: jsoncESLintParser },
      plugins: { test: { rules: { remove: rule } } },
      rules: { 'test/remove': 'error' },
    },
    'package.json',
  );
  expect(messages).toEqual([]);
  expect(fixed).toBe(true);
  return output;
};

describe('fixRemoveLegacyNode', () => {
  it.each([
    ['only', '{"remove": 1}', '{}'],
    ['first', '{"remove": 1, "a": 2}', '{ "a": 2}'],
    ['middle', '{"a": 1, "remove": 2, "b": 3}', '{"a": 1,  "b": 3}'],
    ['last', '{"a": 1, "remove": 2}', '{"a": 1 }'],
    ['last, with a trailing comma', '{"a": 1, "remove": 2,}', '{"a": 1, }'],
    ['last, on its own line', '{\n  "a": 1,\n  "remove": 2\n}', '{\n  "a": 1\n  \n}'],
  ])('should remove a property that is %s', (_, code, expected) => {
    expect(removeFrom(code)).toBe(expected);
  });

  it.each([
    ['only', '["remove"]', '[]'],
    ['first', '["remove", "a"]', '[ "a"]'],
    ['middle', '["a", "remove", "b"]', '["a",  "b"]'],
    ['last', '["a", "remove"]', '["a" ]'],
    ['last, with a trailing comma', '["a", "remove",]', '["a", ]'],
    ['last, on its own line', '[\n  "a",\n  "remove"\n]', '[\n  "a"\n  \n]'],
  ])('should remove an array element that is %s', (_, code, expected) => {
    expect(removeFrom(code)).toBe(expected);
  });
});
