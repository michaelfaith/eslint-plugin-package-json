import rule, { DEPENDENCY_TYPES } from '../../rules/restrict-dist-tags.ts';
import { legacyRuleTester } from './ruleTester.ts';

legacyRuleTester.run('restrict-dist-tags', rule, {
  invalid: [
    ...DEPENDENCY_TYPES.map((dependencyType) => ({
      code: `{
  "${dependencyType}": {
    "package-a": "stable"
  }
}`,
      errors: [
        {
          column: 18,
          data: {
            dependencyType,
            tag: 'stable',
          },
          endColumn: 26,
          endLine: 3,
          line: 3,
          messageId: 'disallowedDistTag',
        },
      ],
      name: `unknown tag in ${dependencyType}`,
    })),

    {
      code: `{
  "dependencies": {
    "package-a": "latest",
    "package-b": "rc",
    "package-c": "stable"
  }
}`,
      errors: [
        {
          column: 18,
          data: {
            dependencyType: 'dependencies',
            tag: 'latest',
          },
          endColumn: 26,
          endLine: 3,
          line: 3,
          messageId: 'disallowedDistTag',
        },
        {
          column: 18,
          data: {
            dependencyType: 'dependencies',
            tag: 'stable',
          },
          endColumn: 26,
          endLine: 5,
          line: 5,
          messageId: 'disallowedDistTag',
        },
      ],
      name: 'allowed list',
      options: [{ allowed: ['rc'] }],
    },

    {
      code: `{
  "dependencies": {
    "package-a": "latest"
  },
  "devDependencies": {
    "package-b": "latest"
  }
}`,
      errors: [
        {
          column: 18,
          data: {
            dependencyType: 'dependencies',
            tag: 'latest',
          },
          endColumn: 26,
          endLine: 3,
          line: 3,
          messageId: 'disallowedDistTag',
        },
      ],
      name: 'allowedFor restricts tags to selected dependency types',
      options: [{ allowedFor: ['devDependencies'] }],
    },

    {
      code: `{
  "dependencies": {
    "package-a": "beta"
  },
  "devDependencies": {
    "package-b": "rc"
  }
}`,
      errors: [
        {
          column: 18,
          data: {
            dependencyType: 'dependencies',
            tag: 'beta',
          },
          endColumn: 24,
          endLine: 3,
          line: 3,
          messageId: 'disallowedDistTag',
        },
        {
          column: 18,
          data: {
            dependencyType: 'devDependencies',
            tag: 'rc',
          },
          endColumn: 22,
          endLine: 6,
          line: 6,
          messageId: 'disallowedDistTag',
        },
      ],
      name: 'empty allowedFor disallows dist-tags in every dependency type',
      options: [{ allowed: ['rc'], allowedFor: [] }],
    },

    {
      code: `{
  "dependencies": {
    "package-a": "beta"
  },
  "devDependencies": {
    "package-b": "rc"
  }
}`,
      errors: [
        {
          column: 18,
          data: {
            dependencyType: 'dependencies',
            tag: 'beta',
          },
          endColumn: 24,
          endLine: 3,
          line: 3,
          messageId: 'disallowedDistTag',
        },
      ],
      name: 'allowedFor and allowed combination',
      options: [
        {
          allowed: ['rc'],
          allowedFor: ['devDependencies'],
        },
      ],
    },

    {
      code: `{
  "dependencies": {
    "package-a": "next"
  }
}`,
      errors: [
        {
          column: 18,
          data: {
            dependencyType: 'dependencies',
            tag: 'next',
          },
          endColumn: 24,
          endLine: 3,
          line: 3,
          messageId: 'disallowedDistTag',
        },
      ],
      name: 'empty allowed rejects every dist-tag',
      options: [{ allowed: [] }],
    },
  ],

  valid: [
    '{}',
    '{ "dependencies": {} }',

    {
      code: `{
  "overrides": {
    "package-a": "stable"
  }
}`,
      name: 'ignores non-dependency types',
    },

    ...DEPENDENCY_TYPES.map(
      (dependencyType) => `{
  "${dependencyType}": {
    "latest": "latest",
    "dev": "dev",
    "next": "next",
    "alpha": "alpha",
    "beta": "beta",
    "canary": "canary",
    "rc": "rc"
  }
}`,
    ),

    {
      code: `{
  "dependencies": {
    "package-a": "rc"
  },
  "devDependencies": {
    "package-b": "rc"
  },
  "optionalDependencies": {
    "package-c": "rc"
  },
  "peerDependencies": {
    "package-d": "rc"
  }
}`,
      name: 'omitted allowedFor allows tags in every dependency type',
      options: [{ allowed: ['rc'] }],
    },

    {
      code: `{
  "dependencies": {
    "package-a": "^1.2.3",
    "package-b": "~1.2.3",
    "package-c": ">=1.2.3",
    "package-d": "1.2.3",
    "package-e": "*"
  }
}`,
    },

    {
      code: `{
  "dependencies": {
    "package-a": "workspace:*",
    "package-b": "workspace:^",
    "package-c": "workspace:~1.2.3",
    "package-d": "workspace:1.2.3"
  }
}`,
    },

    {
      code: `{
  "dependencies": {
    "package-a": "file:../package-a",
    "package-b": "../package-b",
    "package-c": "link:../package-c",
    "package-d": "git+https://github.com/example/package-d.git",
    "package-e": "https://example.com/package-e.tgz",
    "package-f": "npm:other-package@1.2.3",
    "package-g": "catalog:"
  }
}`,
    },

    {
      code: `{
  "dependencies": {
    "package-a": 123,
    "package-b": null,
    "package-c": {},
    "package-d": true
  }
}`,
    },

    {
      code: `{
  "dependencies": {
    "package-a": "stable"
  }
}`,
      filename: 'not-package.json',
      options: [{ allowed: [] }],
    },
  ],
});
