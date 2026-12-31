import rules from '../../rules/valid-properties.ts';
import { ruleTester } from './ruleTester.ts';

ruleTester.run('valid-devDependencies', rules['valid-devDependencies'], {
  invalid: [
    {
      code: `{
	"devDependencies": null
}
`,
      errors: [
        {
          column: 21,
          data: {
            error: 'the value is `null`, but should be a record of dependencies',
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
	"devDependencies": 123
}
`,
      errors: [
        {
          column: 21,
          data: {
            error: 'the type should be `object`, not `number`',
          },
          endColumn: 24,
          endLine: 2,
          line: 2,
          messageId: 'validationError',
        },
      ],
    },
    {
      code: `{
	"devDependencies": "./script.js"
}
`,
      errors: [
        {
          column: 21,
          data: {
            error: 'the type should be `object`, not `string`',
          },
          endColumn: 34,
          endLine: 2,
          line: 2,
          messageId: 'validationError',
        },
      ],
    },
    {
      code: `{
	"devDependencies": []
}
`,
      errors: [
        {
          column: 21,
          data: {
            error: 'the type should be `object`, not `array`',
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
	"devDependencies": {
        "david": "bowie",
        "trent": 123,
        "the-fragile": null,
        "pink-floyd": {},
        "childish-gambino": "workspace"
    }
}
`,
      errors: [
        {
          column: 18,
          data: {
            error: 'dependency version for `trent` should be a string: 123',
          },
          endColumn: 21,
          endLine: 4,
          line: 4,
          messageId: 'validationError',
        },
        {
          column: 24,
          data: {
            error: 'dependency version for `the-fragile` should be a string: null',
          },
          endColumn: 28,
          endLine: 5,
          line: 5,
          messageId: 'validationError',
        },
        {
          column: 23,
          data: {
            error: 'dependency version for `pink-floyd` should be a string: [object Object]',
          },
          endColumn: 25,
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
  "devDependencies": {
    "silver-mt-zion": "^1.2.3",
    "nin": "file:./nin",
    "gybe": "catalog:",
    "radiohead": "git+https://github.com/user/repo.git",
    "sigur-ros": "https://example.com/sigur-ros.tgz",
    "explosions-in-the-sky": "workspace:^",
    "alt-j": "workspace:~",
    "run-the-jewels": "workspace:*",
    "thee-silver-mt-zion": "workspace:^1.2.3",
    "efrim-manuel-menuck": "npm:bar@^1.0.0",
    "jessica-moss": "beta"
  }
}`,
    `{ "devDependencies": {} }`,
  ],
});
