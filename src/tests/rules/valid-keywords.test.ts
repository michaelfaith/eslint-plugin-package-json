import rules from '../../rules/valid-properties.ts';
import { ruleTester } from './ruleTester.ts';

ruleTester.run('valid-keywords', rules['valid-keywords'], {
  invalid: [
    {
      code: `{
	"keywords": null
}
`,
      errors: [
        {
          column: 14,
          data: {
            error: 'the value is `null`, but should be an `Array` of strings',
          },
          endColumn: 18,
          endLine: 2,
          line: 2,
          messageId: 'validationError',
        },
      ],
    },
    {
      code: `{
	"keywords": 123
}
`,
      errors: [
        {
          column: 14,
          data: {
            error: 'the type should be `Array`, not `number`',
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
	"keywords": "invalid"
}
`,
      errors: [
        {
          column: 14,
          data: {
            error: 'the type should be `Array`, not `string`',
          },
          endColumn: 23,
          endLine: 2,
          line: 2,
          messageId: 'validationError',
        },
      ],
    },
    {
      code: `{
	"keywords": {
      "invalid-bin": 123
    }
}
`,
      errors: [
        {
          column: 14,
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
	"keywords": [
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
            error: 'item at index 1 is empty, but should be a keyword string',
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
    {
      code: `{
  "keywords": ["valid", 123, null]
}`,
      errors: [
        {
          column: 25,
          data: { error: 'item at index 1 should be a string, not `number`' },
          endColumn: 28,
          endLine: 2,
          line: 2,
          messageId: 'validationError',
        },
        {
          column: 30,
          data: { error: 'item at index 2 should be a string, not `null`' },
          endColumn: 34,
          endLine: 2,
          line: 2,
          messageId: 'validationError',
        },
      ],
      name: 'array items',
    },
  ],
  valid: ['{}', `{ "keywords": [] }`, `{ "keywords": ["nin", "A Silver Mt. Zion"] }`],
});
