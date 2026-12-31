import rules from '../../rules/valid-properties.ts';
import { ruleTester } from './ruleTester.ts';

ruleTester.run('valid-libc', rules['valid-libc'], {
  invalid: [
    {
      code: `{
	"libc": null
}
`,
      errors: [
        {
          column: 10,
          data: {
            error: 'the value is `null`, but should be an `Array` or a `string`',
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
	"libc": 123
}
`,
      errors: [
        {
          column: 10,
          data: {
            error: 'the type should be `Array` or `string`, not `number`',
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
	"libc": ""
}
`,
      errors: [
        {
          column: 10,
          data: {
            error: 'the value is empty, but should be the name of a version of libc',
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
	"libc": {
      "invalid-bin": 123
    }
}
`,
      errors: [
        {
          column: 10,
          data: {
            error: 'the type should be `Array` or `string`, not `object`',
          },
          endColumn: 6,
          endLine: 4,
          line: 2,
          messageId: 'validationError',
        },
      ],
    },
    {
      code: `{
	"libc": [
      "",
      123,
      null,
      {}
    ]
}
`,
      errors: [
        {
          column: 7,
          data: {
            error: 'item at index 0 is empty, but should be the name of a version of libc',
          },
          endColumn: 9,
          endLine: 3,
          line: 3,
          messageId: 'validationError',
        },
        {
          column: 7,
          data: {
            error: 'item at index 1 should be a string, not `number`',
          },
          endColumn: 10,
          endLine: 4,
          line: 4,
          messageId: 'validationError',
        },
        {
          column: 7,
          data: {
            error: 'item at index 2 should be a string, not `null`',
          },
          endColumn: 11,
          endLine: 5,
          line: 5,
          messageId: 'validationError',
        },
        {
          column: 7,
          data: {
            error: 'item at index 3 should be a string, not `object`',
          },
          endColumn: 9,
          endLine: 6,
          line: 6,
          messageId: 'validationError',
        },
      ],
    },
  ],
  valid: ['{}', `{ "libc": [] }`, `{ "libc": ["glibc", "musl"] }`, `{ "libc": "glibc" }`],
});
