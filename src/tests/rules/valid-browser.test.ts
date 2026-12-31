import rules from '../../rules/valid-properties.ts';
import { ruleTester } from './ruleTester.ts';

ruleTester.run('valid-browser', rules['valid-browser'], {
  invalid: [
    {
      code: `{
	"browser": null
}
`,
      errors: [
        {
          column: 13,
          data: {
            error: 'the value is `null`, but should be a `string`',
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
	"browser": 123
}
`,
      errors: [
        {
          column: 13,
          data: {
            error: 'the type should be a `string`, not `number`',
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
	"browser": []
}
`,
      errors: [
        {
          column: 13,
          data: {
            error: 'the type should be a `string`, not `Array`',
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
	"browser": ""
}
`,
      errors: [
        {
          column: 13,
          data: {
            error:
              'the value is empty, but should be the path to the module that should be used in the browser',
          },
          endColumn: 15,
          endLine: 2,
          line: 2,
          messageId: 'validationError',
        },
      ],
    },
  ],
  valid: ['{}', `{ "browser": "./index.umd.js" }`, `{ "browser": "index.umd.js" }`],
});
