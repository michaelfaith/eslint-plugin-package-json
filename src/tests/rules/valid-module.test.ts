import rules from '../../rules/valid-properties.ts';
import { ruleTester } from './ruleTester.ts';

ruleTester.run('valid-module', rules['valid-module'], {
  invalid: [
    {
      code: `{
	"module": null
}
`,
      errors: [
        {
          column: 12,
          data: {
            error: 'the value is `null`, but should be a `string`',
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
	"module": 123
}
`,
      errors: [
        {
          column: 12,
          data: {
            error: 'the type should be a `string`, not `number`',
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
	"module": []
}
`,
      errors: [
        {
          column: 12,
          data: {
            error: 'the type should be a `string`, not `Array`',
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
	"module": ""
}
`,
      errors: [
        {
          column: 12,
          data: {
            error: "the value is empty, but should be the path to the package's main module",
          },
          endColumn: 14,
          endLine: 2,
          line: 2,
          messageId: 'validationError',
        },
      ],
    },
  ],
  valid: ['{}', `{ "module": "./index.js" }`, `{ "module": "index.js" }`],
});
