import rules from '../../rules/valid-properties.ts';
import { ruleTester } from './ruleTester.ts';

ruleTester.run('valid-homepage', rules['valid-homepage'], {
  invalid: [
    {
      code: `{
	"homepage": null
}
`,
      errors: [
        {
          column: 14,
          data: {
            error: 'the value is `null`, but should be a `string`',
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
	"homepage": 123
}
`,
      errors: [
        {
          column: 14,
          data: {
            error: 'the type should be a `string`, not `number`',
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
	"homepage": ""
}
`,
      errors: [
        {
          column: 14,
          data: {
            error: 'the value is empty, but should be a valid url',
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
	"homepage": "not-a-homepage"
}
`,
      errors: [
        {
          column: 14,
          data: {
            error: 'the value is not a valid url',
          },
          endColumn: 30,
          endLine: 2,
          line: 2,
          messageId: 'validationError',
        },
      ],
    },
  ],
  valid: ['{}', `{ "homepage": "https://nin.com" }`, `{ "homepage": "http://gybe.com" }`],
});
