import rules from '../../rules/valid-properties.ts';
import { ruleTester } from './ruleTester.ts';

ruleTester.run('valid-os', rules['valid-os'], {
  invalid: [
    {
      code: `{
	"os": null
}
`,
      errors: [
        {
          column: 8,
          data: {
            error: 'the value is `null`, but should be an `Array` of strings',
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
	"os": 123
}
`,
      errors: [
        {
          column: 8,
          data: {
            error: 'the type should be `Array`, not `number`',
          },
          endColumn: 11,
          endLine: 2,
          line: 2,
          messageId: 'validationError',
        },
      ],
    },
    {
      code: `{
	"os": "invalid"
}
`,
      errors: [
        {
          column: 8,
          data: {
            error: 'the type should be `Array`, not `string`',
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
	"os": {
      "invalid-bin": 123
    }
}
`,
      errors: [
        {
          column: 8,
          data: {
            error: 'the type should be `Array`, not `object`',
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
	"os": [
      "invalid",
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
            error: `the value "invalid" is not valid. Valid OS values are: aix, android, darwin, freebsd, linux, openbsd, sunos, win32`,
          },
          endColumn: 16,
          endLine: 3,
          line: 3,
          messageId: 'validationError',
        },
        {
          column: 7,
          data: {
            error: 'item at index 1 is empty, but should be the name of an operating system',
          },
          endColumn: 9,
          endLine: 4,
          line: 4,
          messageId: 'validationError',
        },
        {
          column: 7,
          data: {
            error: 'item at index 2 should be a string, not `number`',
          },
          endColumn: 10,
          endLine: 5,
          line: 5,
          messageId: 'validationError',
        },
        {
          column: 7,
          data: {
            error: 'item at index 3 should be a string, not `null`',
          },
          endColumn: 11,
          endLine: 6,
          line: 6,
          messageId: 'validationError',
        },
        {
          column: 7,
          data: {
            error: 'item at index 4 should be a string, not `object`',
          },
          endColumn: 9,
          endLine: 7,
          line: 7,
          messageId: 'validationError',
        },
      ],
    },
  ],
  valid: ['{}', `{ "os": [] }`, `{ "os": ["win32", "linux"] }`],
});
