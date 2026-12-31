import rules from '../../rules/valid-properties.ts';
import { ruleTester } from './ruleTester.ts';

ruleTester.run('valid-bin', rules['valid-bin'], {
  invalid: [
    {
      code: `{
	"bin": null
}
`,
      errors: [
        {
          column: 9,
          data: {
            error: 'the value is `null`, but should be a `string` or an `object`',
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
	"bin": 123
}
`,
      errors: [
        {
          column: 9,
          data: {
            error: 'the type should be `string` or `object`, not `number`',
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
	"bin": ""
}
`,
      errors: [
        {
          column: 9,
          data: {
            error: 'the value is empty, but should be a relative path',
          },
          endColumn: 11,
          endLine: 2,
          line: 2,
          messageId: 'validationError',
        },
      ],
    },
    {
      code: `{
	"bin": {
      "invalid-bin": 123
    }
}
`,
      errors: [
        {
          column: 22,
          data: {
            error: 'the value of property "invalid-bin" should be a string',
          },
          endColumn: 25,
          endLine: 3,
          line: 3,
          messageId: 'validationError',
        },
      ],
    },
    {
      code: `{
	"bin": {
      "invalid-bin": ""
    }
}
`,
      errors: [
        {
          column: 22,
          data: {
            error: 'the value of property "invalid-bin" is empty, but should be a relative path',
          },
          endColumn: 24,
          endLine: 3,
          line: 3,
          messageId: 'validationError',
        },
      ],
    },
    {
      code: `{
	"bin": {
      "": "invalid-key"
    }
}
`,
      errors: [
        {
          column: 11,
          data: {
            error: 'property 0 has an empty key, but should be a valid command name',
          },
          endColumn: 24,
          endLine: 3,
          line: 3,
          messageId: 'validationError',
        },
      ],
    },
    {
      code: `{
	"bin": {
      "": "invalid-key",
      "   ": "invalid-key"
    }
}
`,
      errors: [
        {
          column: 11,
          data: {
            error: 'property 0 has an empty key, but should be a valid command name',
          },
          endColumn: 24,
          endLine: 3,
          line: 3,
          messageId: 'validationError',
        },
        {
          column: 14,
          data: {
            error: 'property 1 has an empty key, but should be a valid command name',
          },
          endColumn: 27,
          endLine: 4,
          line: 4,
          messageId: 'validationError',
        },
      ],
    },
    {
      code: `{
  "bin": {
    "foo": "./foo.js",
    "1": ""
  }
}
`,
      errors: [
        {
          column: 10,
          data: {
            error: 'the value of property "1" is empty, but should be a relative path',
          },
          endColumn: 12,
          endLine: 4,
          line: 4,
          messageId: 'validationError',
        },
      ],
      name: 'integer-like key after another key',
    },
    {
      code: `{
  "bin": {
    "foo": "",
    "bar": "./bar.js",
    "foo": 123,
    "baz": ""
  }
}
`,
      errors: [
        {
          column: 12,
          data: {
            error: 'the value of property "foo" should be a string',
          },
          endColumn: 15,
          endLine: 5,
          line: 5,
          messageId: 'validationError',
        },
        {
          column: 12,
          data: {
            error: 'the value of property "baz" is empty, but should be a relative path',
          },
          endColumn: 14,
          endLine: 6,
          line: 6,
          messageId: 'validationError',
        },
      ],
      name: 'duplicate key, where the last value is the one that is validated',
    },
  ],
  valid: [
    '{}',
    `{ "bin": "./silver-mt-zion.js" }`,
    `{ "bin": "silver-mt-zion.js" }`,
    `{ "bin": { "silver-mt-zion": "./silver-mt-zion.js" } }`,
    `{ "bin": { "silver-mt-zion": "silver-mt-zion.js" } }`,
    `{ "bin": { "silver-mt-zion": "silver-mt-zion.js", "nin": "./nin.js" } }`,
    `{ "bin": { "silverMtZion": "silver-mt-zion.js", "NIN": "./nin.js" } }`,
  ],
});
