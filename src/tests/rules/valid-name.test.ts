import rules from '../../rules/valid-properties.ts';
import { ruleTester } from './ruleTester.ts';

ruleTester.run('valid-name', rules['valid-name'], {
  invalid: [
    {
      code: `{
	"name": null
}
`,
      errors: [
        {
          column: 10,
          data: {
            error: 'the value is `null`, but should be a `string`',
          },
          endColumn: 14,
          endLine: 2,
          line: 2,
          messageId: 'validationError',
        },
      ],
    },
    {
      code: `{
	"name": 123
}
`,
      errors: [
        {
          column: 10,
          data: {
            error: 'the type should be a `string`, not `number`',
          },
          endColumn: 13,
          endLine: 2,
          line: 2,
          messageId: 'validationError',
        },
      ],
    },
    {
      code: `{
	"name": ""
}
`,
      errors: [
        {
          column: 10,
          data: {
            error: 'the value is empty, but should be a valid name',
          },
          endColumn: 12,
          endLine: 2,
          line: 2,
          messageId: 'validationError',
        },
      ],
    },
    {
      code: `{
	"name": "excited!"
}
`,
      errors: [
        {
          column: 10,
          data: {
            error: 'name can no longer contain special characters ("~\'!()*")',
          },
          endColumn: 20,
          endLine: 2,
          line: 2,
          messageId: 'validationError',
        },
      ],
    },
    {
      code: `{
	"name": "$!"
}
`,
      errors: [
        {
          column: 10,
          data: {
            error: 'name can only contain URL-friendly characters',
          },
          endColumn: 14,
          endLine: 2,
          line: 2,
          messageId: 'validationError',
        },
        {
          column: 10,
          data: {
            error: 'name can no longer contain special characters ("~\'!()*")',
          },
          endColumn: 14,
          endLine: 2,
          line: 2,
          messageId: 'validationError',
        },
      ],
    },
    {
      code: `{
	"name": " leading-space:and:weird:chars!"
}
`,
      errors: [
        {
          column: 10,
          data: {
            error: 'name cannot contain leading or trailing spaces',
          },
          endColumn: 43,
          endLine: 2,
          line: 2,
          messageId: 'validationError',
        },
        {
          column: 10,
          data: {
            error: 'name can only contain URL-friendly characters',
          },
          endColumn: 43,
          endLine: 2,
          line: 2,
          messageId: 'validationError',
        },
        {
          column: 10,
          data: {
            error: 'name can no longer contain special characters ("~\'!()*")',
          },
          endColumn: 43,
          endLine: 2,
          line: 2,
          messageId: 'validationError',
        },
      ],
    },
    {
      code: `{
	"name": "InvalidPackageNameWithPrivateFalse",
	"private": false
}
`,
      errors: [
        {
          column: 10,
          data: {
            error: 'name can no longer contain capital letters',
          },
          endColumn: 46,
          endLine: 2,
          line: 2,
          messageId: 'validationError',
        },
      ],
    },
  ],
  valid: ['{}', `{ "name": "valid-package-name" }`, `{ "name": "@scoped/valid-package-name" }`],
});
