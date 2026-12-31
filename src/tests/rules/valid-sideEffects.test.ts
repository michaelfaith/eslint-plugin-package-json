import rules from '../../rules/valid-properties.ts';
import { ruleTester } from './ruleTester.ts';

ruleTester.run('valid-sideEffects', rules['valid-sideEffects'], {
  invalid: [
    {
      code: `{
	"sideEffects": null
}
`,
      errors: [
        {
          column: 17,
          data: {
            error: 'the value is `null`, but should be a `boolean` or an `Array`',
          },
          endColumn: 21,
          endLine: 2,
          line: 2,
          messageId: 'validationError',
        },
      ],
    },
    {
      code: `{
	"sideEffects": 123
}
`,
      errors: [
        {
          column: 17,
          data: {
            error: 'the type should be `boolean` or `Array`, not `number`',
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
	"sideEffects": "invalid"
}
`,
      errors: [
        {
          column: 17,
          data: {
            error: 'the type should be `boolean` or `Array`, not `string`',
          },
          endColumn: 26,
          endLine: 2,
          line: 2,
          messageId: 'validationError',
        },
      ],
    },
    {
      code: `{
	"sideEffects": {
      "invalid-bin": 123
    }
}
`,
      errors: [
        {
          column: 17,
          data: {
            error: 'the type should be `boolean` or `Array`, not `object`',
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
	"sideEffects": [
      "valid",
      "",
      123,
      null
    ]
}
`,
      errors: [
        {
          column: 7,
          data: {
            error:
              'item at index 1 is empty, but should be a path to a file with side effects or a glob pattern',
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
      ],
    },
  ],
  valid: [
    '{}',
    `{ "sideEffects": true }`,
    `{ "sideEffects": false }`,
    `{ "sideEffects": [] }`,
    `{ "sideEffects": ["nin", "silver-mt-zion"] }`,
  ],
});
