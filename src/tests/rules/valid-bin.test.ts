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
          data: {
            error: 'the value is `null`, but should be a `string` or an `object`',
          },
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
          data: {
            error: 'the type should be `string` or `object`, not `number`',
          },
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
          data: {
            error: 'the value is empty, but should be a relative path',
          },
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
          data: {
            error: 'the value of property "invalid-bin" should be a string',
          },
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
          data: {
            error: 'the value of property "invalid-bin" is empty, but should be a relative path',
          },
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
          data: {
            error: 'property 0 has an empty key, but should be a valid command name',
          },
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
          data: {
            error: 'property 0 has an empty key, but should be a valid command name',
          },
          line: 3,
          messageId: 'validationError',
        },
        {
          data: {
            error: 'property 1 has an empty key, but should be a valid command name',
          },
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
          line: 5,
          messageId: 'validationError',
        },
        {
          column: 12,
          data: {
            error: 'the value of property "baz" is empty, but should be a relative path',
          },
          endColumn: 14,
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
