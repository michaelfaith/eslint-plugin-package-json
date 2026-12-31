import rules from '../../rules/valid-properties.ts';
import { ruleTester } from './ruleTester.ts';

ruleTester.run('valid-scripts', rules['valid-scripts'], {
  invalid: [
    {
      code: `{
	"scripts": null
}
`,
      errors: [
        {
          column: 13,
          data: {
            error: 'the value is `null`, but should be an `object`',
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
	"scripts": 123
}
`,
      errors: [
        {
          column: 13,
          data: {
            error: 'the type should be `object`, not `number`',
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
	"scripts": "./script.js"
}
`,
      errors: [
        {
          column: 13,
          data: {
            error: 'the type should be `object`, not `string`',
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
	"scripts": {
      "invalid": 123
    }
}
`,
      errors: [
        {
          column: 18,
          data: {
            error: 'the value of property "invalid" should be a string',
          },
          endColumn: 21,
          endLine: 3,
          line: 3,
          messageId: 'validationError',
        },
      ],
    },
    {
      code: `{
	"scripts": {
      "invalid": ""
    }
}
`,
      errors: [
        {
          column: 18,
          data: {
            error: 'the value of property "invalid" is empty, but should be a script command',
          },
          endColumn: 20,
          endLine: 3,
          line: 3,
          messageId: 'validationError',
        },
      ],
    },
    {
      code: `{
	"scripts": {
      "": "invalid"
    }
}
`,
      errors: [
        {
          column: 11,
          data: {
            error: 'property 0 has an empty key, but should be a script name',
          },
          endColumn: 20,
          endLine: 3,
          line: 3,
          messageId: 'validationError',
        },
      ],
    },
    {
      code: `{
	"scripts": {
      "": "invalid",
      "   ": "invalid"
    }
}
`,
      errors: [
        {
          column: 11,
          data: {
            error: 'property 0 has an empty key, but should be a script name',
          },
          endColumn: 20,
          endLine: 3,
          line: 3,
          messageId: 'validationError',
        },
        {
          column: 14,
          data: {
            error: 'property 1 has an empty key, but should be a script name',
          },
          endColumn: 23,
          endLine: 4,
          line: 4,
          messageId: 'validationError',
        },
      ],
    },
  ],
  valid: [
    '{}',
    `{ "scripts": { "silver-mt-zion": "node ./silver-mt-zion.js" } }`,
    `{ "scripts": { "silver-mt-zion": "node ./silver-mt-zion.js", "nin": "node ./nin.js" } }`,
  ],
});
