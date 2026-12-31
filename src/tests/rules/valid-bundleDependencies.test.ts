import rules from '../../rules/valid-properties.ts';
import { ruleTester } from './ruleTester.ts';

ruleTester.run('valid-bundleDependencies', rules['valid-bundleDependencies'], {
  invalid: ['bundleDependencies', 'bundledDependencies'].flatMap((property) => [
    {
      code: `{
	"${property}": null
}
`,
      errors: [
        {
          column: property.length + 6,
          data: {
            error: 'the value is `null`, but should be an `Array` or a `boolean`',
          },
          endColumn: property.length + 10,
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
          column: property.length + 6,
          data: {
            error: 'the type should be `Array` or `boolean`, not `number`',
          },
          endColumn: property.length + 9,
          endLine: 2,
          line: 2,
          messageId: 'validationError',
        },
      ],
    },
    {
      code: `{
	"${property}": "invalid"
}
`,
      errors: [
        {
          column: property.length + 6,
          data: {
            error: 'the type should be `Array` or `boolean`, not `string`',
          },
          endColumn: property.length + 15,
          endLine: 2,
          line: 2,
          messageId: 'validationError',
        },
      ],
    },
    {
      code: `{
	"${property}": {
      "invalid-bin": 123
    }
}
`,
      errors: [
        {
          column: property.length + 6,
          data: {
            error: 'the type should be `Array` or `boolean`, not `object`',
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
	"${property}": [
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
            error: 'item at index 1 is empty, but should be a dependency name',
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
  ]),
  valid: [
    '{}',
    ...['bundleDependencies', 'bundledDependencies'].flatMap((property) => [
      `{ "${property}": true }`,
      `{ "${property}": false }`,
      `{ "${property}": [] }`,
      `{ "${property}": ["nin", "silver-mt-zion"] }`,
    ]),
  ],
});
