import {
  validateContributors,
  validateExports,
  validateKeywords,
  validateLicense,
  validateName,
} from 'package-json-validator';
import { describe, expect, it } from 'vitest';

import { ruleTester } from '../tests/rules/ruleTester.ts';
import { createSimpleValidPropertyRule } from './createSimpleValidPropertyRule.ts';

describe(createSimpleValidPropertyRule, () => {
  it('should mark the rule as recommended by default', () => {
    const { rule } = createSimpleValidPropertyRule('name', validateName);

    expect(rule.meta.docs?.recommended).toBe(true);
  });

  it('should not mark the rule as recommended when isRecommended is false', () => {
    const { rule } = createSimpleValidPropertyRule('name', validateName, {
      isRecommended: false,
    });

    expect(rule.meta.docs?.recommended).toBe(false);
  });

  it('should include the aliases in the rule description', () => {
    const { rule } = createSimpleValidPropertyRule('license', validateLicense, {
      aliases: ['licence'],
    });

    expect(rule.meta.docs?.description).toBe(
      'Enforce that the `license` property (or its alias `licence`) is valid.',
    );
  });
});

ruleTester.run(
  'valid-license',
  createSimpleValidPropertyRule('license', validateLicense, { aliases: ['licence'] }).rule,
  {
    invalid: [
      {
        code: `{
  "licence": null,
  "license": 123
}`,
        errors: [
          {
            column: 14,
            data: { error: 'the value is `null`, but should be a `string`' },
            endColumn: 18,
            line: 2,
            messageId: 'validationError',
          },
          {
            column: 14,
            data: { error: 'the type should be a `string`, not `number`' },
            endColumn: 17,
            line: 3,
            messageId: 'validationError',
          },
        ],
        name: 'both the property and its alias',
      },
    ],
    valid: [
      '{}',
      '[]',
      { code: '{ "config": { "license": 123, "licence": 123 } }', name: 'nested in an object' },
      { code: '{ "files": [{ "license": 123 }] }', name: 'nested in an array' },
      { code: '{ "license": 123 }', filename: 'not-a-package.json', name: 'not a package.json' },
    ],
  },
);

ruleTester.run('valid-keywords', createSimpleValidPropertyRule('keywords', validateKeywords).rule, {
  invalid: [
    {
      code: `{
  "keywords": ["valid", 123, null]
}`,
      errors: [
        {
          column: 25,
          data: { error: 'item at index 1 should be a string, not `number`' },
          endColumn: 28,
          line: 2,
          messageId: 'validationError',
        },
        {
          column: 30,
          data: { error: 'item at index 2 should be a string, not `null`' },
          endColumn: 34,
          line: 2,
          messageId: 'validationError',
        },
      ],
      name: 'array items',
    },
  ],
  valid: ['{ "keywords": ["valid"] }'],
});

ruleTester.run('valid-exports', createSimpleValidPropertyRule('exports', validateExports).rule, {
  invalid: [
    {
      code: `{
  "exports": {
    ".": { "types": "./index.d.ts", "default": 123 },
    "./foo": ""
  }
}`,
      errors: [
        {
          column: 48,
          data: {
            error:
              'the value of "default" should be either an entry point path or an object of export conditions',
          },
          endColumn: 51,
          line: 3,
          messageId: 'validationError',
        },
        {
          column: 14,
          data: { error: 'the value of "./foo" is empty, but should be an entry point path' },
          endColumn: 16,
          line: 4,
          messageId: 'validationError',
        },
      ],
      name: 'object properties, at different depths',
    },
  ],
  valid: ['{ "exports": { ".": { "default": "./index.js" } } }'],
});

ruleTester.run(
  'valid-contributors',
  createSimpleValidPropertyRule('contributors', validateContributors).rule,
  {
    invalid: [
      {
        code: `{
  "contributors": [{ "name": "Jessica Moss" }, { "name": "" }]
}`,
        errors: [
          {
            column: 58,
            data: { error: 'name should not be empty' },
            endColumn: 60,
            line: 2,
            messageId: 'validationError',
          },
        ],
        name: 'object properties inside of array items',
      },
    ],
    valid: ['{ "contributors": [{ "name": "Jessica Moss" }] }'],
  },
);
