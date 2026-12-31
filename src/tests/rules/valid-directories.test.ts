import rules from '../../rules/valid-properties.ts';
import { ruleTester } from './ruleTester.ts';

ruleTester.run('valid-directories', rules['valid-directories'], {
  invalid: [
    {
      code: `{
	"directories": null
}
`,
      errors: [
        {
          column: 17,
          data: {
            error: 'the value is `null`, but should be an `object`',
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
	"directories": 123
}
`,
      errors: [
        {
          column: 17,
          data: {
            error: 'the type should be `object`, not `number`',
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
	"directories": "./script.js"
}
`,
      errors: [
        {
          column: 17,
          data: {
            error: 'the type should be `object`, not `string`',
          },
          endColumn: 30,
          endLine: 2,
          line: 2,
          messageId: 'validationError',
        },
      ],
    },
    {
      code: `{
	"directories": []
}
`,
      errors: [
        {
          column: 17,
          data: {
            error: 'the type should be `object`, not `array`',
          },
          endColumn: 19,
          endLine: 2,
          line: 2,
          messageId: 'validationError',
        },
      ],
    },
  ],
  valid: ['{}', `{ "directories": { "bin": "dist/bin", "man": "docs" } }`],
});
