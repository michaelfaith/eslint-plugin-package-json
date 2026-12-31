import rules from '../../rules/valid-properties.ts';
import { ruleTester } from './ruleTester.ts';

ruleTester.run('valid-exports', rules['valid-exports'], {
  invalid: [
    {
      code: `{
	"exports": null
}
`,
      errors: [
        {
          column: 13,
          data: {
            error: 'the value is `null`, but should be an `object` or `string`',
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
	"exports": 123
}
`,
      errors: [
        {
          column: 13,
          data: {
            error: 'the type should be `object` or `string`, not `number`',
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
	"exports": ""
}
`,
      errors: [
        {
          column: 13,
          data: {
            error: 'the value is empty, but should be an entry point path',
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
	"exports": {
      "./invalid": 123
    }
}
`,
      errors: [
        {
          column: 20,
          data: {
            error:
              'the value of "./invalid" should be either an entry point path or an object of export conditions',
          },
          endColumn: 23,
          endLine: 3,
          line: 3,
          messageId: 'validationError',
        },
      ],
    },
    {
      code: `{
	"exports": {
      "./invalid": ""
    }
}
`,
      errors: [
        {
          column: 20,
          data: {
            error: 'the value of "./invalid" is empty, but should be an entry point path',
          },
          endColumn: 22,
          endLine: 3,
          line: 3,
          messageId: 'validationError',
        },
      ],
    },
    {
      code: `{
	"exports": {
      "": "invalid"
    }
}
`,
      errors: [
        {
          column: 11,
          data: {
            error: 'property 0 has an empty key, but should be an export condition',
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
	"exports": {
      "": "invalid",
      "   ": "invalid"
    }
}
`,
      errors: [
        {
          column: 11,
          data: {
            error: 'property 0 has an empty key, but should be an export condition',
          },
          endColumn: 20,
          endLine: 3,
          line: 3,
          messageId: 'validationError',
        },
        {
          column: 14,
          data: {
            error: 'property 1 has an empty key, but should be an export condition',
          },
          endColumn: 23,
          endLine: 4,
          line: 4,
          messageId: 'validationError',
        },
      ],
    },
    {
      code: `{
  "exports": {
    ".": { "types": "./index.d.ts", "default": 123 },
    "./foo": ""
  }
}`,
      errors: [
        {
          column: 48,
          data: {
            error:
              'the value of "default" should be either an entry point path or an object of export conditions',
          },
          endColumn: 51,
          endLine: 3,
          line: 3,
          messageId: 'validationError',
        },
        {
          column: 14,
          data: { error: 'the value of "./foo" is empty, but should be an entry point path' },
          endColumn: 16,
          endLine: 4,
          line: 4,
          messageId: 'validationError',
        },
      ],
      name: 'object properties, at different depths',
    },
    {
      code: `{
  "exports": {
    "./foo": "./foo.js",
    "1": {
      "default": "./index.js",
      "20": "",
      "3": 123
    }
  }
}`,
      errors: [
        {
          column: 13,
          data: { error: 'the value of "20" is empty, but should be an entry point path' },
          endColumn: 15,
          endLine: 6,
          line: 6,
          messageId: 'validationError',
        },
        {
          column: 12,
          data: {
            error:
              'the value of "3" should be either an entry point path or an object of export conditions',
          },
          endColumn: 15,
          endLine: 7,
          line: 7,
          messageId: 'validationError',
        },
      ],
      name: 'integer-like keys, at different depths',
    },
  ],
  valid: [
    '{}',
    `{ "exports": "./index.js" }`,
    `{ "exports": { ".": "./index.js", "./secondary": "./secondary.js" } }`,
    `{ "exports": { ".": { "types": "./index.d.ts", "default": "./index.js" } } }`,
  ],
});
