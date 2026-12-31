import rules from '../../rules/valid-properties.ts';
import { ruleTester } from './ruleTester.ts';

ruleTester.run('valid-man', rules['valid-man'], {
  invalid: [
    {
      code: `{
	"man": null
}
`,
      errors: [
        {
          column: 9,
          data: {
            error: 'the value is `null`, but should be an `Array` or a `string`',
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
	"man": 123
}
`,
      errors: [
        {
          column: 9,
          data: {
            error: 'the type should be `Array` or `string`, not `number`',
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
	"man": ""
}
`,
      errors: [
        {
          column: 9,
          data: {
            error: 'the value is empty, but should be the path to a man file',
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
	"man": {
      "invalid-bin": 123
    }
}
`,
      errors: [
        {
          column: 9,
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
	"man": [
      "./man/doc.one",
      "./man/doc.gz",
      "./man/doc.Infinity",
      "man/doc",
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
            error: 'item at index 0 is not valid; it should be the path to a man file',
          },
          endColumn: 22,
          endLine: 3,
          line: 3,
          messageId: 'validationError',
        },
        {
          column: 7,
          data: {
            error: 'item at index 1 is not valid; it should be the path to a man file',
          },
          endColumn: 21,
          endLine: 4,
          line: 4,
          messageId: 'validationError',
        },
        {
          column: 7,
          data: {
            error: 'item at index 2 is not valid; it should be the path to a man file',
          },
          endColumn: 27,
          endLine: 5,
          line: 5,
          messageId: 'validationError',
        },
        {
          column: 7,
          data: {
            error: 'item at index 3 is not valid; it should be the path to a man file',
          },
          endColumn: 16,
          endLine: 6,
          line: 6,
          messageId: 'validationError',
        },
        {
          column: 7,
          data: {
            error: 'item at index 4 is empty, but should be the path to a man file',
          },
          endColumn: 9,
          endLine: 7,
          line: 7,
          messageId: 'validationError',
        },
        {
          column: 7,
          data: {
            error: 'item at index 5 should be a string, not `number`',
          },
          endColumn: 10,
          endLine: 8,
          line: 8,
          messageId: 'validationError',
        },
        {
          column: 7,
          data: {
            error: 'item at index 6 should be a string, not `null`',
          },
          endColumn: 11,
          endLine: 9,
          line: 9,
          messageId: 'validationError',
        },
        {
          column: 7,
          data: {
            error: 'item at index 7 should be a string, not `object`',
          },
          endColumn: 9,
          endLine: 10,
          line: 10,
          messageId: 'validationError',
        },
      ],
    },
  ],
  valid: ['{}', `{ "man": [] }`, `{ "man": ["./man/doc.1", "./man/doc.2.gz"] }`],
});
