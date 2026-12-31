import rules from '../../rules/valid-properties.ts';
import { ruleTester } from './ruleTester.ts';

ruleTester.run('valid-devEngines', rules['valid-devEngines'], {
  invalid: [
    {
      code: `{
	"devEngines": null
}
`,
      errors: [
        {
          column: 16,
          data: {
            error: 'the value is `null`, but should be an `object`',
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
	"devEngines": 123
}
`,
      errors: [
        {
          column: 16,
          data: {
            error: 'the value should be an `object`, not `number`',
          },
          endColumn: 19,
          endLine: 2,
          line: 2,
          messageId: 'validationError',
        },
      ],
    },
    {
      code: `{
	"devEngines": []
}
`,
      errors: [
        {
          column: 16,
          data: {
            error: 'the value should be an `object`, not `Array`',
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
	"devEngines": "invalid"
}
`,
      errors: [
        {
          column: 16,
          data: {
            error: 'the value should be an `object`, not `string`',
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
	"devEngines": {
      "cpu": null,
      "packageManager": "Please use pnpm",
      "runtime": 123
    }
}
`,
      errors: [
        {
          column: 14,
          data: {
            error:
              'the value is `null`, but should be an object with at least `name` and optionally `version` and `onFail`',
          },
          endColumn: 18,
          endLine: 3,
          line: 3,
          messageId: 'validationError',
        },
        {
          column: 25,
          data: {
            error:
              'the value should be an object with at least `name` and optionally `version` and `onFail`, not `string`',
          },
          endColumn: 42,
          endLine: 4,
          line: 4,
          messageId: 'validationError',
        },
        {
          column: 18,
          data: {
            error:
              'the value should be an object with at least `name` and optionally `version` and `onFail`, not `number`',
          },
          endColumn: 21,
          endLine: 5,
          line: 5,
          messageId: 'validationError',
        },
      ],
    },
    {
      code: `{
	"devEngines": {
      "invalid": "invalid-key"
    }
}
`,
      errors: [
        {
          column: 18,
          data: {
            error:
              'unexpected property `invalid`; only the following properties are allowed: cpu, libc, os, packageManager, runtime',
          },
          endColumn: 31,
          endLine: 3,
          line: 3,
          messageId: 'validationError',
        },
      ],
    },
    {
      code: `{
	"devEngines": {
      "cpu": {
        "name": "",
        "onFail": "invalid"
      },
      "packageManager": {
        "version": 123,
        "onFail": "error"
      },
      "runtime": {
        "name": null
      }
    }
}
`,
      errors: [
        {
          column: 17,
          data: {
            error: 'the `name` property should not be empty',
          },
          endColumn: 19,
          endLine: 4,
          line: 4,
          messageId: 'validationError',
        },
        {
          column: 19,
          data: {
            error:
              'the `onFail` property should be one of the following values: warn, error, ignore, download',
          },
          endColumn: 28,
          endLine: 5,
          line: 5,
          messageId: 'validationError',
        },
        {
          column: 25,
          data: {
            error: 'missing required property `name` in devEngine object',
          },
          endColumn: 8,
          endLine: 10,
          line: 7,
          messageId: 'validationError',
        },
        {
          column: 20,
          data: {
            error: 'the `version` property should be a string, but got `number`',
          },
          endColumn: 23,
          endLine: 8,
          line: 8,
          messageId: 'validationError',
        },
        {
          column: 17,
          data: {
            error: 'the `name` property should be a string, but got `null`',
          },
          endColumn: 21,
          endLine: 12,
          line: 12,
          messageId: 'validationError',
        },
      ],
    },
  ],
  valid: [
    '{}',
    `{ "devEngines": { "cpu": [], "libc": [], "os": [], "packageManager": [], "runtime": [] } }`,
    `{
	"devEngines": {
      "cpu": {
        "name": "x64",
        "onFail": "warn"
      },
      "packageManager": {
        "name": "pnpm",
        "version": ">=10.0.0",
        "onFail": "error"
      },
      "runtime": {
        "name": "node",
        "version": ">=22.0.0",
        "onFail": "download"
      }
    }
}
`,
    `{
	"devEngines": {
      "cpu": [{
        "name": "x64",
        "onFail": "warn"
      }],
      "packageManager": [{
        "name": "pnpm",
        "version": ">=10.0.0",
        "onFail": "error"
      }],
      "runtime": [{
        "name": "node",
        "version": ">=22.0.0",
        "onFail": "download"
      }]
    }
}
`,
  ],
});
