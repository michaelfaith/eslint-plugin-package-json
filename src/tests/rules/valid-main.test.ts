import rules from '../../rules/valid-properties.ts';
import { ruleTester } from './ruleTester.ts';

ruleTester.run('valid-main', rules['valid-main'], {
  invalid: [
    {
      code: `{
	"main": null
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
	"main": 123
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
	"main": []
}
`,
      errors: [
        {
          column: 10,
          data: {
            error: 'the type should be a `string`, not `Array`',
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
	"main": ""
}
`,
      errors: [
        {
          column: 10,
          data: {
            error: "the value is empty, but should be the path to the package's main module",
          },
          endColumn: 12,
          endLine: 2,
          line: 2,
          messageId: 'validationError',
        },
      ],
    },
  ],
  valid: ['{}', `{ "main": "./index.js" }`, `{ "main": "index.js" }`],
});
