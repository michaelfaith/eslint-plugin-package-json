import rules from '../../rules/valid-properties.ts';
import { ruleTester } from './ruleTester.ts';

ruleTester.run('valid-engines', rules['valid-engines'], {
  invalid: [
    {
      code: `{
	"engines": null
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
	"engines": 123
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
	"engines": []
}
`,
      errors: [
        {
          column: 13,
          data: {
            error: 'the type should be `object`, not `Array`',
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
	"engines": "invalid"
}
`,
      errors: [
        {
          column: 13,
          data: {
            error: 'the type should be `object`, not `string`',
          },
          endColumn: 22,
          endLine: 2,
          line: 2,
          messageId: 'validationError',
        },
      ],
    },
    {
      code: `{
	"engines": {
      "npm": 123
    }
}
`,
      errors: [
        {
          column: 14,
          data: {
            error: 'the value of property "npm" should be a string',
          },
          endColumn: 17,
          endLine: 3,
          line: 3,
          messageId: 'validationError',
        },
      ],
    },
    {
      code: `{
	"engines": {
      "invalid-bin": ""
    }
}
`,
      errors: [
        {
          column: 22,
          data: {
            error: 'the value of property "invalid-bin" is empty, but should be a semver range',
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
	"engines": {
      "": "invalid-key",
      "   ": "invalid-key"
    }
}
`,
      errors: [
        {
          column: 11,
          data: {
            error: 'property 0 has an empty key, but should be a runtime or package manager',
          },
          endColumn: 24,
          endLine: 3,
          line: 3,
          messageId: 'validationError',
        },
        {
          column: 14,
          data: {
            error: 'property 1 has an empty key, but should be a runtime or package manager',
          },
          endColumn: 27,
          endLine: 4,
          line: 4,
          messageId: 'validationError',
        },
      ],
    },
  ],
  valid: [
    `{ "engines": { "node": "^24.11.0" } }`,
    `{ "engines": { "node": "^24.11.0", "npm": "Please use pnpm", "pnpm": "^10" } }`,
  ],
});
