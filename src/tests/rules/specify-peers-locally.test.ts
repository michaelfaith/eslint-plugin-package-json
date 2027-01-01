import rule from '../../rules/specify-peers-locally.ts';
import { ruleTester } from './ruleTester.ts';

ruleTester.run('specify-peers-locally', rule, {
  invalid: [
    {
      code: `{
  "peerDependencies": {
    "abc": "4.5.6"
  },
  "devDependencies": {
    "def": "1.2.3",
    "ghi": "1.2.3"
  }
}`,
      errors: [
        {
          column: 5,
          data: { name: 'abc' },
          endColumn: 19,
          endLine: 3,
          line: 3,
          messageId: 'devDependencyNotDefined',
          suggestions: [
            {
              data: { name: 'abc' },
              messageId: 'addToDevDependencies',
              output: `{
  "peerDependencies": {
    "abc": "4.5.6"
  },
  "devDependencies": {
    "abc": "4.5.6",
    "def": "1.2.3",
    "ghi": "1.2.3"
  }
}`,
            },
          ],
        },
      ],
      filename: 'package.json',
    },
    {
      code: `{
  "peerDependencies": {
    "abc": "1.2.3"
  },
  "devDependencies": {}
}`,
      errors: [
        {
          column: 5,
          data: { name: 'abc' },
          endColumn: 19,
          endLine: 3,
          line: 3,
          messageId: 'devDependencyNotDefined',
          suggestions: [
            {
              data: { name: 'abc' },
              messageId: 'addToDevDependencies',
              output: `{
  "peerDependencies": {
    "abc": "1.2.3"
  },
  "devDependencies": {
    "abc": "1.2.3"
  }
}`,
            },
          ],
        },
      ],
      filename: 'package.json',
    },
    {
      code: `{
	"peerDependencies": {
		"abc": "1.2.3"
	}
}`,
      errors: [
        {
          column: 3,
          data: { name: 'abc' },
          endColumn: 17,
          endLine: 3,
          line: 3,
          messageId: 'devDependencyNotDefined',
          suggestions: [],
        },
      ],
      filename: 'package.json',
    },
    {
      // Versions that aren't strings are reported without a suggestion
      code: `{
  "peerDependencies": {
    "def": "^2.0.0",
    "abc": 123
  },
  "devDependencies": {
    "xyz": "1.0.0",
    "ghi": "1.0.0"
  }
}`,
      errors: [
        {
          column: 5,
          data: { name: 'def' },
          endColumn: 20,
          endLine: 3,
          line: 3,
          messageId: 'devDependencyNotDefined',
          suggestions: [
            {
              data: { name: 'def' },
              messageId: 'addToDevDependencies',
              output: `{
  "peerDependencies": {
    "def": "^2.0.0",
    "abc": 123
  },
  "devDependencies": {
    "def": "^2.0.0",
    "ghi": "1.0.0",
    "xyz": "1.0.0"
  }
}`,
            },
          ],
        },
        {
          column: 5,
          data: { name: 'abc' },
          endColumn: 15,
          endLine: 4,
          line: 4,
          messageId: 'devDependencyNotDefined',
          suggestions: [],
        },
      ],
    },
    // `dependencies` only counts for peers that are marked as optional
    ...[
      '"peerDependenciesMeta": {}',
      '"peerDependenciesMeta": null',
      '"peerDependenciesMeta": { "abc": true }',
      '"peerDependenciesMeta": { "abc": {} }',
      '"peerDependenciesMeta": { "abc": { "optional": false } }',
      '"peerDependenciesMeta": { "abc": { "optional": "true" } }',
      '"peerDependenciesMeta": { "abc": { "other": true } }',
      '"peerDependenciesMeta": { "def": { "optional": true } }',
      '"config": { "peerDependenciesMeta": { "abc": { "optional": true } } }',
    ].map((meta) => ({
      code: `{
  "peerDependencies": { "abc": "1.2.3" },
  "dependencies": { "abc": "1.2.3" },
  ${meta}
}`,
      errors: [
        {
          column: 25,
          data: { name: 'abc' },
          endColumn: 39,
          endLine: 2,
          line: 2,
          messageId: 'devDependencyNotDefined',
          suggestions: [],
        },
      ],
    })),
    // Optional peers still have to be declared in one of the top-level objects
    ...[
      '"dependencies": {}',
      '"dependencies": ["abc"]',
      '"devDependencies": null',
      '"devDependencies": "abc"',
      '"config": { "dependencies": { "abc": "1.2.3" } }',
      '"config": { "devDependencies": { "abc": "1.2.3" } }',
    ].map((property) => ({
      code: `{
  "peerDependencies": { "abc": "1.2.3" },
  "peerDependenciesMeta": { "abc": { "optional": true } },
  ${property}
}`,
      errors: [
        {
          column: 25,
          data: { name: 'abc' },
          endColumn: 39,
          endLine: 2,
          line: 2,
          messageId: 'devDependencyNotDefined',
          suggestions: [],
        },
      ],
    })),
  ],

  valid: [
    `{}`,
    `{
	"peerDependencies": {}
}`,
    `{
  "peerDependencies": {
    "abc": "1.2.3"
  },
  "peerDependenciesMeta": {
    "abc": {
      "optional": true
    }
  },
  "dependencies": {
    "abc": "1.2.3"
  }
}`,
    `{
	"devDependencies": {
		"abc": "1.2.3",
        "123": "1.2.3"
	}
}`,
    `{
    "peerDependencies": {},
	"devDependencies": {
		"abc": "1.2.3",
		"def": "1.2.3"
	}
}`,
    `{
	"peerDependencies": {
        "abc": "1.2.3"
    },
	"devDependencies": {
		"abc": "1.2.3",
		"def": "1.2.3"
	}
}`,
    `{
	"peerDependencies": {
        "abc": "1.2.3"
    },
	"devDependencies": {
		"abc": "1.2.3"
	}
}`,
    '[]',
    '{ "peerDependencies": null }',
    '{ "peerDependencies": "abc" }',
    '{ "peerDependencies": ["abc"] }',
    '{ "config": { "peerDependencies": { "abc": "1.2.3" } } }',
    '{ "peerDependencies": { "abc": 123 }, "devDependencies": { "abc": null } }',
    {
      code: '{ "peerDependencies": { "abc": "1.2.3" } }',
      filename: 'not-a-package.json',
    },
  ],
});
