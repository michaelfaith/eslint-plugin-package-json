import rules from '../../rules/valid-properties.ts';
import { ruleTester } from './ruleTester.ts';

ruleTester.run('valid-config', rules['valid-config'], {
  invalid: [
    {
      code: `{
	"config": null
}
`,
      errors: [
        {
          column: 12,
          data: {
            error: 'the value is `null`, but should be an `object`',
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
	"config": 123
}
`,
      errors: [
        {
          column: 12,
          data: {
            error: 'the type should be `object`, not `number`',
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
	"config": "./script.js"
}
`,
      errors: [
        {
          column: 12,
          data: {
            error: 'the type should be `object`, not `string`',
          },
          endColumn: 25,
          endLine: 2,
          line: 2,
          messageId: 'validationError',
        },
      ],
    },
    {
      code: `{
	"config": []
}
`,
      errors: [
        {
          column: 12,
          data: {
            error: 'the type should be `object`, not `array`',
          },
          endColumn: 14,
          endLine: 2,
          line: 2,
          messageId: 'validationError',
        },
      ],
    },
  ],
  valid: [
    '{}',
    `{ "config": { "silver-mt-zion": "node ./silver-mt-zion.js" } }`,
    `{ "config": { "silver-mt-zion": "node ./silver-mt-zion.js", "nin": "node ./nin.js" } }`,
    `{ "config": { "silver-mt-zion": {"leadSinger": "Efrim Manuel Menuck"}, "nin": "node ./nin.js" } }`,
  ],
});
