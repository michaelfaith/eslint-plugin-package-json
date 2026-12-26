import json, { type JSONRuleDefinition } from '@eslint/json';
import type { ElementNode, MemberNode } from '@humanwhocodes/momoa';
import { Linter } from 'eslint';
import { describe, expect, it } from 'vitest';

import { fixRemoveNode } from './fixRemoveNode.ts';

/** Removes the member with the name `remove`, or array element with the value `remove` */
const removeFrom = (code: string) => {
  const rule: JSONRuleDefinition = {
    create(context) {
      const report = (node: ElementNode | MemberNode) => {
        context.report({ fix: fixRemoveNode(context, node), message: 'remove', node });
      };

      return {
        'Array > Element[value.value=remove]': report,
        'Member[name.value=remove]': report,
      };
    },
    meta: { fixable: 'code' },
  };

  const { fixed, messages, output } = new Linter().verifyAndFix(
    code,
    {
      files: ['**/*.json'],
      language: 'json/json',
      plugins: { json, test: { rules: { remove: rule } } },
      rules: { 'test/remove': 'error' },
    },
    'package.json',
  );
  expect(messages).toEqual([]);
  expect(fixed).toBe(true);
  return output;
};

describe('fixRemoveNode', () => {
  it.each([
    ['only', '{"remove": 1}', '{}'],
    ['first', '{"remove": 1, "a": 2}', '{ "a": 2}'],
    ['middle', '{"a": 1, "remove": 2, "b": 3}', '{"a": 1,  "b": 3}'],
    ['last', '{"a": 1, "remove": 2}', '{"a": 1 }'],
    ['last, on its own line', '{\n  "a": 1,\n  "remove": 2\n}', '{\n  "a": 1\n  \n}'],
  ])('should remove a member that is %s', (_, code, expected) => {
    expect(removeFrom(code)).toBe(expected);
  });

  it.each([
    ['only', '["remove"]', '[]'],
    ['first', '["remove", "a"]', '[ "a"]'],
    ['middle', '["a", "remove", "b"]', '["a",  "b"]'],
    ['last', '["a", "remove"]', '["a" ]'],
    ['last, on its own line', '[\n  "a",\n  "remove"\n]', '[\n  "a"\n  \n]'],
  ])('should remove an array element that is %s', (_, code, expected) => {
    expect(removeFrom(code)).toBe(expected);
  });
});
