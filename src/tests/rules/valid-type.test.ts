import rules from '../../rules/valid-properties.ts';
import { ruleTester } from './ruleTester.ts';

ruleTester.run('valid-type', rules['valid-type'], {
  invalid: [
    {
      code: `{
	"type": null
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
	"type": 123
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
	"type": ""
}
`,
      errors: [
        {
          column: 10,
          data: {
            error: 'the value is empty, but should be one of: commonjs, module',
          },
          endColumn: 12,
          endLine: 2,
          line: 2,
          messageId: 'validationError',
        },
      ],
    },
  ],
  valid: ['{}', `{ "type": "commonjs" }`, `{ "type": "module" }`],
});
