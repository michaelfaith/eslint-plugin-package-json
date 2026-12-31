import type { RuleTester } from 'eslint';
import { describe, vi } from 'vitest';

import rules from '../../rules/valid-properties.ts';
import { detectPackageManager } from '../../utils/packageManager/detectPackageManager.ts';
import { ruleTester } from './ruleTester.ts';

vi.mock('../../utils/packageManager/detectPackageManager.ts', () => ({
  detectPackageManager: vi.fn(),
}));

interface TestEnvironment {
  description: string;
  before: () => void;
  additionalValidTests?: RuleTester.ValidTestCase[];
  additionalInvalidTests?: RuleTester.InvalidTestCase[];
}

const testEnvironments: TestEnvironment[] = [
  {
    description: 'with pnpm 11.1.0',
    before: () => {
      vi.mocked(detectPackageManager).mockReturnValue({
        name: 'pnpm',
        version: '11.1.0',
      });
    },
    additionalValidTests: [
      {
        code: `{
  "dependencies": {
    "cst-records": "record-label:foo@^1.2.3"
  }
}
`,
      },
    ],
    additionalInvalidTests: [
      {
        code: `{
  "dependencies": {
    "empty-custom-protocol": "work:",
    "bad-custom-protocol": "work:git+foo://github.com/npm/cli.git"
  }
}
`,
        errors: [
          {
            column: 30,
            data: {
              error:
                'invalid version spec for dependency `empty-custom-protocol`: Unsupported URL Type "work:": work:',
            },
            endColumn: 37,
            endLine: 3,
            line: 3,
            messageId: 'validationError',
          },
          {
            column: 28,
            data: {
              error:
                'invalid custom protocol arg for dependency `bad-custom-protocol`: Unsupported URL Type "git+foo:": git+foo://github.com/npm/cli.git',
            },
            endColumn: 67,
            endLine: 4,
            line: 4,
            messageId: 'validationError',
          },
        ],
      },
    ],
  },
  {
    description: 'with pnpm 11.x',
    before: () => {
      vi.mocked(detectPackageManager).mockReturnValue({
        name: 'pnpm',
        version: '11.x',
      });
    },
    additionalValidTests: [
      {
        code: `{
  "dependencies": {
    "cst-records": "record-label:foo@^1.2.3"
  }
}
`,
      },
    ],
    additionalInvalidTests: [
      {
        code: `{
  "dependencies": {
    "empty-custom-protocol": "work:",
    "bad-custom-protocol": "work:git+foo://github.com/npm/cli.git"
  }
}
`,
        errors: [
          {
            column: 30,
            data: {
              error:
                'invalid version spec for dependency `empty-custom-protocol`: Unsupported URL Type "work:": work:',
            },
            endColumn: 37,
            endLine: 3,
            line: 3,
            messageId: 'validationError',
          },
          {
            column: 28,
            data: {
              error:
                'invalid custom protocol arg for dependency `bad-custom-protocol`: Unsupported URL Type "git+foo:": git+foo://github.com/npm/cli.git',
            },
            endColumn: 67,
            endLine: 4,
            line: 4,
            messageId: 'validationError',
          },
        ],
      },
    ],
  },
  {
    description: 'with pnpm 11',
    before: () => {
      vi.mocked(detectPackageManager).mockReturnValue({
        name: 'pnpm',
        version: '11',
      });
    },
    additionalValidTests: [
      {
        code: `{
  "dependencies": {
    "cst-records": "record-label:foo@^1.2.3"
  }
}
`,
      },
    ],
    additionalInvalidTests: [
      {
        code: `{
  "dependencies": {
    "empty-custom-protocol": "work:",
    "bad-custom-protocol": "work:git+foo://github.com/npm/cli.git"
  }
}
`,
        errors: [
          {
            column: 30,
            data: {
              error:
                'invalid version spec for dependency `empty-custom-protocol`: Unsupported URL Type "work:": work:',
            },
            endColumn: 37,
            endLine: 3,
            line: 3,
            messageId: 'validationError',
          },
          {
            column: 28,
            data: {
              error:
                'invalid custom protocol arg for dependency `bad-custom-protocol`: Unsupported URL Type "git+foo:": git+foo://github.com/npm/cli.git',
            },
            endColumn: 67,
            endLine: 4,
            line: 4,
            messageId: 'validationError',
          },
        ],
      },
    ],
  },
  {
    description: 'with a pnpm version range from 11.1.0',
    before: () => {
      vi.mocked(detectPackageManager).mockReturnValue({
        name: 'pnpm',
        version: '^11.5.0',
      });
    },
    additionalValidTests: [
      {
        code: `{
  "dependencies": {
    "cst-records": "record-label:foo@^1.2.3"
  }
}
`,
      },
    ],
  },
  {
    description: 'with a pnpm version range from before 11.1.0 that also allows it',
    before: () => {
      vi.mocked(detectPackageManager).mockReturnValue({
        name: 'pnpm',
        version: '>=10',
      });
    },
    additionalValidTests: [
      {
        code: `{
  "dependencies": {
    "cst-records": "record-label:foo@^1.2.3"
  }
}
`,
      },
    ],
  },
  {
    description: 'with a pnpm version range below 11.1.0',
    before: () => {
      vi.mocked(detectPackageManager).mockReturnValue({
        name: 'pnpm',
        version: '<11.1.0',
      });
    },
    additionalInvalidTests: [
      {
        code: `{
  "dependencies": {
    "cst-records": "record-label:foo@^1.2.3"
  }
}
`,
        errors: [
          {
            column: 20,
            data: {
              error:
                'invalid version spec for dependency `cst-records`: tags may not have any characters that encodeURIComponent encodes',
            },
            endColumn: 45,
            endLine: 3,
            line: 3,
            messageId: 'validationError',
          },
        ],
      },
    ],
  },
  {
    description: 'with pnpm 11.0.0',
    before: () => {
      vi.mocked(detectPackageManager).mockReturnValue({
        name: 'pnpm',
        version: '11.0.0',
      });
    },
  },
  {
    description: 'with pnpm 10.0.0',
    before: () => {
      vi.mocked(detectPackageManager).mockReturnValue({
        name: 'pnpm',
        version: '10.0.0',
      });
    },
  },
  {
    description: 'with pnpm, but no version',
    before: () => {
      vi.mocked(detectPackageManager).mockReturnValue({
        name: 'pnpm',
      });
    },
    additionalValidTests: [
      {
        code: `{
  "dependencies": {
    "cst-records": "record-label:foo@^1.2.3"
  }
}
`,
      },
    ],
    additionalInvalidTests: [
      {
        code: `{
  "dependencies": {
    "empty-custom-protocol": "work:",
    "bad-custom-protocol": "work:git+foo://github.com/npm/cli.git"
  }
}
`,
        errors: [
          {
            column: 30,
            data: {
              error:
                'invalid version spec for dependency `empty-custom-protocol`: Unsupported URL Type "work:": work:',
            },
            endColumn: 37,
            endLine: 3,
            line: 3,
            messageId: 'validationError',
          },
          {
            column: 28,
            data: {
              error:
                'invalid custom protocol arg for dependency `bad-custom-protocol`: Unsupported URL Type "git+foo:": git+foo://github.com/npm/cli.git',
            },
            endColumn: 67,
            endLine: 4,
            line: 4,
            messageId: 'validationError',
          },
        ],
      },
    ],
  },
  {
    description: 'with npm',
    before: () => {
      vi.mocked(detectPackageManager).mockReturnValue({
        name: 'npm',
        version: '11.12.0',
      });
    },
  },
  {
    description: 'with yarn',
    before: () => {
      vi.mocked(detectPackageManager).mockReturnValue({
        name: 'yarn',
        version: '4.18.0',
      });
    },
  },
  {
    description: 'with no package manager detected',
    before: () => {
      vi.mocked(detectPackageManager).mockReturnValue(null);
    },
  },
];

describe.each(testEnvironments)(
  '$description',
  ({ before, additionalValidTests, additionalInvalidTests }) => {
    ruleTester.run('valid-dependencies', rules['valid-dependencies'], {
      invalid: [
        {
          before,
          code: `{
	"dependencies": null
}
`,
          errors: [
            {
              column: 18,
              data: {
                error: 'the value is `null`, but should be a record of dependencies',
              },
              endColumn: 22,
              endLine: 2,
              line: 2,
              messageId: 'validationError',
            },
          ],
        },
        {
          before,
          code: `{
	"dependencies": 123
}
`,
          errors: [
            {
              column: 18,
              data: {
                error: 'the type should be `object`, not `number`',
              },
              endColumn: 21,
              endLine: 2,
              line: 2,
              messageId: 'validationError',
            },
          ],
        },
        {
          before,
          code: `{
	"dependencies": "./script.js"
}
`,
          errors: [
            {
              column: 18,
              data: {
                error: 'the type should be `object`, not `string`',
              },
              endColumn: 31,
              endLine: 2,
              line: 2,
              messageId: 'validationError',
            },
          ],
        },
        {
          before,
          code: `{
	"dependencies": []
}
`,
          errors: [
            {
              column: 18,
              data: {
                error: 'the type should be `object`, not `array`',
              },
              endColumn: 20,
              endLine: 2,
              line: 2,
              messageId: 'validationError',
            },
          ],
        },
        {
          before,
          code: `{
	"dependencies": {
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
              column: 14,
              data: {
                error: 'dependency version for `trent` should be a string: 123',
              },
              endColumn: 17,
              endLine: 4,
              line: 4,
              messageId: 'validationError',
            },
            {
              column: 20,
              data: {
                error: 'dependency version for `the-fragile` should be a string: null',
              },
              endColumn: 24,
              endLine: 5,
              line: 5,
              messageId: 'validationError',
            },
            {
              column: 19,
              data: {
                error: 'dependency version for `pink-floyd` should be a string: [object Object]',
              },
              endColumn: 21,
              endLine: 6,
              line: 6,
              messageId: 'validationError',
            },
          ],
        },
        ...(additionalInvalidTests?.map((test) => ({ before, ...test })) ?? []),
      ],
      valid: [
        {
          before,
          code: '{}',
        },
        {
          before,
          code: `{
  "dependencies": {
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
        },
        {
          before,
          code: `{ "dependencies": {} }`,
        },
        ...(additionalValidTests?.map((test) => ({ before, ...test })) ?? []),
      ],
    });
  },
);
