import rules from '../../rules/valid-properties.ts';
import { ruleTester } from './ruleTester.ts';

ruleTester.run('valid-private', rules['valid-private'], {
  invalid: [
    {
      code: `{
	"private": null
}
`,
      errors: [
        {
          column: 13,
          data: {
            error: 'the value is `null`, but should be a `boolean`',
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
	"private": 123
}
`,
      errors: [
        {
          column: 13,
          data: {
            error: 'the type should be a `boolean`, not `number`',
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
	"private": "true"
}
`,
      errors: [
        {
          column: 13,
          data: {
            error: 'the type should be a `boolean`, not `string`',
          },
          endColumn: 19,
          endLine: 2,
          line: 2,
          messageId: 'validationError',
        },
      ],
    },
    {
      code: `{
	"private": {}
}
`,
      errors: [
        {
          column: 13,
          data: {
            error: 'the type should be a `boolean`, not `object`',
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
	"private": []
}
`,
      errors: [
        {
          column: 13,
          data: {
            error: 'the type should be a `boolean`, not `Array`',
          },
          endColumn: 15,
          endLine: 2,
          line: 2,
          messageId: 'validationError',
        },
      ],
    },
  ],
  valid: ['{}', `{ "private": true }`, `{ "private": false }`],
});
