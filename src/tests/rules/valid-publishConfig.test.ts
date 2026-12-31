import rules from '../../rules/valid-properties.ts';
import { ruleTester } from './ruleTester.ts';

ruleTester.run('valid-publishConfig', rules['valid-publishConfig'], {
  invalid: [
    {
      code: `{
	"publishConfig": null
}
`,
      errors: [
        {
          column: 19,
          data: {
            error: 'the value is `null`, but should be an `object`',
          },
          endColumn: 23,
          endLine: 2,
          line: 2,
          messageId: 'validationError',
        },
      ],
    },
    {
      code: `{
	"publishConfig": 123
}
`,
      errors: [
        {
          column: 19,
          data: {
            error: 'the type should be `object`, not `number`',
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
	"publishConfig": "string"
}
`,
      errors: [
        {
          column: 19,
          data: {
            error: 'the type should be `object`, not `string`',
          },
          endColumn: 27,
          endLine: 2,
          line: 2,
          messageId: 'validationError',
        },
      ],
    },
    {
      code: `{
	"publishConfig": {
        "access": "not right",
        "bin": "",
        "cpu": ["", "   "],
        "directory": "",
        "exports": {
            "": "./dist/index.js",
            "./secondary": ""
        },
        "main": "",
        "provenance": null,
        "tag": ""
    }
}
`,
      errors: [
        {
          column: 19,
          data: {
            error: `the value "not right" is not valid. Valid types are: public, restricted`,
          },
          endColumn: 30,
          endLine: 3,
          line: 3,
          messageId: 'validationError',
        },
        {
          column: 16,
          data: {
            error: 'the value is empty, but should be a relative path',
          },
          endColumn: 18,
          endLine: 4,
          line: 4,
          messageId: 'validationError',
        },
        {
          column: 17,
          data: {
            error: 'item at index 0 is empty, but should be the name of a CPU architecture',
          },
          endColumn: 19,
          endLine: 5,
          line: 5,
          messageId: 'validationError',
        },
        {
          column: 21,
          data: {
            error: 'item at index 1 is empty, but should be the name of a CPU architecture',
          },
          endColumn: 26,
          endLine: 5,
          line: 5,
          messageId: 'validationError',
        },
        {
          column: 22,
          data: {
            error: 'the value is empty, but should be the path to a subdirectory',
          },
          endColumn: 24,
          endLine: 6,
          line: 6,
          messageId: 'validationError',
        },
        {
          column: 17,
          data: {
            error: 'property 0 has an empty key, but should be an export condition',
          },
          endColumn: 34,
          endLine: 8,
          line: 8,
          messageId: 'validationError',
        },
        {
          column: 28,
          data: {
            error: 'the value of "./secondary" is empty, but should be an entry point path',
          },
          endColumn: 30,
          endLine: 9,
          line: 9,
          messageId: 'validationError',
        },
        {
          column: 17,
          data: {
            error: "the value is empty, but should be the path to the package's main module",
          },
          endColumn: 19,
          endLine: 11,
          line: 11,
          messageId: 'validationError',
        },
        {
          column: 23,
          data: {
            error: 'the value is `null`, but should be a `boolean`',
          },
          endColumn: 27,
          endLine: 12,
          line: 12,
          messageId: 'validationError',
        },
        {
          column: 16,
          data: {
            error: 'the value is empty, but should be a release tag',
          },
          endColumn: 18,
          endLine: 13,
          line: 13,
          messageId: 'validationError',
        },
      ],
    },
    {
      code: `{
	"publishConfig": {
        "access": "",
        "bin": 123,
        "cpu": 123,
        "directory": 123,
        "exports": {
            "": 123,
            "./secondary": null
        },
        "main": 123,
        "provenance": 123,
        "tag": 123
    }
}
`,
      errors: [
        {
          column: 19,
          data: {
            error: 'the value is empty, but should be "public" or "restricted"',
          },
          endColumn: 21,
          endLine: 3,
          line: 3,
          messageId: 'validationError',
        },
        {
          column: 16,
          data: {
            error: 'the type should be `string` or `object`, not `number`',
          },
          endColumn: 19,
          endLine: 4,
          line: 4,
          messageId: 'validationError',
        },
        {
          column: 16,
          data: {
            error: 'the type should be `Array`, not `number`',
          },
          endColumn: 19,
          endLine: 5,
          line: 5,
          messageId: 'validationError',
        },
        {
          column: 22,
          data: {
            error: 'the type should be a `string`, not `number`',
          },
          endColumn: 25,
          endLine: 6,
          line: 6,
          messageId: 'validationError',
        },
        {
          column: 17,
          data: {
            error:
              'the value of property 0 should be either an entry point path or an object of export conditions',
          },
          endColumn: 20,
          endLine: 8,
          line: 8,
          messageId: 'validationError',
        },
        {
          column: 17,
          data: {
            error: 'property 0 has an empty key, but should be an export condition',
          },
          endColumn: 20,
          endLine: 8,
          line: 8,
          messageId: 'validationError',
        },
        {
          column: 17,
          data: {
            error: 'the type should be a `string`, not `number`',
          },
          endColumn: 20,
          endLine: 11,
          line: 11,
          messageId: 'validationError',
        },
        {
          column: 23,
          data: {
            error: 'the type should be a `boolean`, not `number`',
          },
          endColumn: 26,
          endLine: 12,
          line: 12,
          messageId: 'validationError',
        },
        {
          column: 16,
          data: {
            error: 'the type should be a `string`, not `number`',
          },
          endColumn: 19,
          endLine: 13,
          line: 13,
          messageId: 'validationError',
        },
      ],
    },
    {
      code: `{
	"publishConfig": {
        "access": [],
        "directory": [],
        "provenance": [],
        "tag": []
    }
}
`,
      errors: [
        {
          column: 19,
          data: {
            error: 'the type should be a `string`, not `Array`',
          },
          endColumn: 21,
          endLine: 3,
          line: 3,
          messageId: 'validationError',
        },
        {
          column: 22,
          data: {
            error: 'the type should be a `string`, not `Array`',
          },
          endColumn: 24,
          endLine: 4,
          line: 4,
          messageId: 'validationError',
        },
        {
          column: 23,
          data: {
            error: 'the type should be a `boolean`, not `Array`',
          },
          endColumn: 25,
          endLine: 5,
          line: 5,
          messageId: 'validationError',
        },
        {
          column: 16,
          data: {
            error: 'the type should be a `string`, not `Array`',
          },
          endColumn: 18,
          endLine: 6,
          line: 6,
          messageId: 'validationError',
        },
      ],
    },
  ],
  valid: [
    '{}',
    `{
    "publishConfig": {
        "access": "restricted",
        "bin": "./bin/cli.js",
        "cpu": ["arm64", "x64"],
        "directory": "dist",
        "exports": {
            ".": "./dist/index.js",
            "./secondary": "./dist/secondary.js"
        },
        "main": "./dist/index.js",
        "provenance": true,
        "tag": "dev"
    }
}`,
    `{
    "publishConfig": {
        "access": null,
        "cpu": [],
        "exports": "./dist/index.js"
    }
}`,
  ],
});
