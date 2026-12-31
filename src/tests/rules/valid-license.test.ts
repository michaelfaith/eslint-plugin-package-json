import rules from '../../rules/valid-properties.ts';
import { ruleTester } from './ruleTester.ts';

ruleTester.run('valid-license', rules['valid-license'], {
  invalid: [
    ...['license', 'licence'].flatMap((property) => [
      {
        code: `{
	"${property}": null
}
`,
        errors: [
          {
            column: 13,
            data: {
              error: 'the value is `null`, but should be a `string`',
            },
            endColumn: 17,
            endLine: 2,
            line: 2,
            messageId: 'validationError',
          },
        ],
      },
      {
        code: `{
	"${property}": 123
}
`,
        errors: [
          {
            column: 13,
            data: {
              error: 'the type should be a `string`, not `number`',
            },
            endColumn: 16,
            endLine: 2,
            line: 2,
            messageId: 'validationError',
          },
        ],
      },
      {
        code: `{
	"${property}": ""
}
`,
        errors: [
          {
            column: 13,
            data: {
              error: 'the value is empty, but should be a valid license',
            },
            endColumn: 15,
            endLine: 2,
            line: 2,
            messageId: 'validationError',
          },
        ],
      },
      {
        code: `{
	"${property}": "not-a-license"
}
`,
        errors: [
          {
            column: 13,
            data: {
              error:
                'license should be a valid SPDX license expression (without "LicenseRef"), "UNLICENSED", or "SEE LICENSE IN <filename>"',
            },
            endColumn: 28,
            endLine: 2,
            line: 2,
            messageId: 'validationError',
          },
        ],
      },
    ]),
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
          endLine: 2,
          line: 2,
          messageId: 'validationError',
        },
        {
          column: 14,
          data: { error: 'the type should be a `string`, not `number`' },
          endColumn: 17,
          endLine: 3,
          line: 3,
          messageId: 'validationError',
        },
      ],
      name: 'both the property and its alias',
    },
  ],
  valid: [
    '{}',
    ...['license', 'licence'].flatMap((property) => [
      `{ "${property}": "MIT" }`,
      `{ "${property}": "UNLICENSED" }`,
      `{ "${property}": "SEE LICENSE IN LICENSE.md" }`,
    ]),
    '[]',
    { code: '{ "config": { "license": 123, "licence": 123 } }', name: 'nested in an object' },
    { code: '{ "files": [{ "license": 123 }] }', name: 'nested in an array' },
    { code: '{ "license": 123 }', filename: 'not-a-package.json', name: 'not a package.json' },
  ],
});
