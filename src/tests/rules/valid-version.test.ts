import rules from '../../rules/valid-properties.ts';
import { ruleTester } from './ruleTester.ts';

ruleTester.run('valid-version', rules['valid-version'], {
  invalid: [
    {
      code: `{
	"version": null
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
      code: `{ "version": 123 }`,
      errors: [
        {
          column: 14,
          data: {
            error: 'the type should be a `string`, not `number`',
          },
          endColumn: 17,
          endLine: 1,
          line: 1,
          messageId: 'validationError',
        },
      ],
    },
    {
      code: `{ "version": "" }`,
      errors: [
        {
          column: 14,
          data: {
            error: 'the value is empty, but should be a valid version',
          },
          endColumn: 16,
          endLine: 1,
          line: 1,
          messageId: 'validationError',
        },
      ],
    },
    {
      code: `{ "version": "latest" }`,
      errors: [
        {
          column: 14,
          data: {
            error: 'the value is not a valid semver version',
          },
          endColumn: 22,
          endLine: 1,
          line: 1,
          messageId: 'validationError',
        },
      ],
    },
    {
      code: `{ "version": "?!" }`,
      errors: [
        {
          column: 14,
          data: {
            error: 'the value is not a valid semver version',
          },
          endColumn: 18,
          endLine: 1,
          line: 1,
          messageId: 'validationError',
        },
      ],
    },
    {
      code: `{ "version": "1" }`,
      errors: [
        {
          column: 14,
          data: {
            error: 'the value is not a valid semver version',
          },
          endColumn: 17,
          endLine: 1,
          line: 1,
          messageId: 'validationError',
        },
      ],
    },
    {
      code: `{ "version": "1.2" }`,
      errors: [
        {
          column: 14,
          data: {
            error: 'the value is not a valid semver version',
          },
          endColumn: 19,
          endLine: 1,
          line: 1,
          messageId: 'validationError',
        },
      ],
    },
  ],
  valid: [
    '{}',
    `{ "version": "1.2.3" }`,
    `{ "version": "1.2.3-beta" }`,
    `{ "version": "1.2.3-beta.0" }`,
  ],
});
