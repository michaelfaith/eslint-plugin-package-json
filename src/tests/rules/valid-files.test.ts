import rules from '../../rules/valid-properties.ts';
import { ruleTester } from './ruleTester.ts';

ruleTester.run('valid-files', rules['valid-files'], {
  invalid: [
    {
      code: `{
	"files": null
}
`,
      errors: [
        {
          column: 11,
          data: {
            error: 'the value is `null`, but should be an `Array` of strings',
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
	"files": 123
}
`,
      errors: [
        {
          column: 11,
          data: {
            error: 'the type should be `Array`, not `number`',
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
	"files": "invalid"
}
`,
      errors: [
        {
          column: 11,
          data: {
            error: 'the type should be `Array`, not `string`',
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
	"files": {
      "invalid-bin": 123
    }
}
`,
      errors: [
        {
          column: 11,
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
	"files": [
      "valid",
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
            error: 'item at index 1 is empty, but should be a file pattern',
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
  valid: ['{}', `{ "files": [] }`, `{ "files": ["CHANGELOG.md", "dist/"] }`],
});
