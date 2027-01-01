import rule from '../../rules/valid-peerDependenciesMeta-relationship.ts';
import { ruleTester } from './ruleTester.ts';

ruleTester.run('valid-peerDependenciesMeta-relationship', rule, {
  invalid: [
    {
      code: `{
	"peerDependenciesMeta": {
		"some-package": {
			"optional": true
		}
	}
}
`,
      errors: [
        {
          column: 3,
          data: { dependencyName: 'some-package' },
          endColumn: 4,
          endLine: 5,
          line: 3,
          messageId: 'unnecessaryPeerDependency',
          suggestions: [
            {
              messageId: 'removePeerDependencyMeta',
              output: `{
	"peerDependenciesMeta": {
\t\t
	}
}
`,
            },
          ],
        },
      ],
    },
    {
      code: `{
	"peerDependencies": {
		"another-package": "^1.0.0"
	},
	"peerDependenciesMeta": {
		"some-package": {
      "optional": true
    }
  }
}
`,
      errors: [
        {
          column: 3,
          data: { dependencyName: 'some-package' },
          endColumn: 6,
          endLine: 8,
          line: 6,
          messageId: 'unnecessaryPeerDependency',
          suggestions: [
            {
              messageId: 'removePeerDependencyMeta',
              output: `{
	"peerDependencies": {
		"another-package": "^1.0.0"
	},
	"peerDependenciesMeta": {
\t\t
  }
}
`,
            },
          ],
        },
      ],
    },
    {
      code: `{
	"peerDependencies": {
		"some-package": "^1.0.0"
	},
	"peerDependenciesMeta": {
		"another-package": {
			"optional": true
		},
		"some-package": {
			"optional": true
		}
	}
}
`,
      errors: [
        {
          column: 3,
          data: { dependencyName: 'another-package' },
          endColumn: 4,
          endLine: 8,
          line: 6,
          messageId: 'unnecessaryPeerDependency',
          suggestions: [
            {
              messageId: 'removePeerDependencyMeta',
              output: `{
	"peerDependencies": {
		"some-package": "^1.0.0"
	},
	"peerDependenciesMeta": {
\t\t
		"some-package": {
			"optional": true
		}
	}
}
`,
            },
          ],
        },
      ],
    },
    {
      code: `{
	"peerDependencies": {
		"some-package": "^1.0.0"
	},
	"peerDependenciesMeta": {
		"some-package": {
			"optional": true
		},
		"another-package": {
			"optional": true
		}
	}
}
`,
      errors: [
        {
          column: 3,
          data: { dependencyName: 'another-package' },
          endColumn: 4,
          endLine: 11,
          line: 9,
          messageId: 'unnecessaryPeerDependency',
          suggestions: [
            {
              messageId: 'removePeerDependencyMeta',
              output: `{
	"peerDependencies": {
		"some-package": "^1.0.0"
	},
	"peerDependenciesMeta": {
		"some-package": {
			"optional": true
		}
\t\t
	}
}
`,
            },
          ],
        },
      ],
    },
    {
      // `peerDependencies` declared after `peerDependenciesMeta`, with several unnecessary entries
      code: `{
  "peerDependenciesMeta": { "a": {}, "b": {}, "c": null },
  "peerDependencies": { "b": "^1.0.0" }
}
`,
      errors: [
        {
          column: 29,
          data: { dependencyName: 'a' },
          endColumn: 36,
          endLine: 2,
          line: 2,
          messageId: 'unnecessaryPeerDependency',
          suggestions: [
            {
              messageId: 'removePeerDependencyMeta',
              output: `{
  "peerDependenciesMeta": {  "b": {}, "c": null },
  "peerDependencies": { "b": "^1.0.0" }
}
`,
            },
          ],
        },
        {
          column: 47,
          data: { dependencyName: 'c' },
          endColumn: 56,
          endLine: 2,
          line: 2,
          messageId: 'unnecessaryPeerDependency',
          suggestions: [
            {
              messageId: 'removePeerDependencyMeta',
              output: `{
  "peerDependenciesMeta": { "a": {}, "b": {}  },
  "peerDependencies": { "b": "^1.0.0" }
}
`,
            },
          ],
        },
      ],
    },
    {
      // `peerDependencies` of the wrong type
      code: `{ "peerDependencies": ["a"], "peerDependenciesMeta": { "a": {} } }`,
      errors: [
        {
          column: 56,
          data: { dependencyName: 'a' },
          endColumn: 63,
          endLine: 1,
          line: 1,
          messageId: 'unnecessaryPeerDependency',
          suggestions: [
            {
              messageId: 'removePeerDependencyMeta',
              output: `{ "peerDependencies": ["a"], "peerDependenciesMeta": {  } }`,
            },
          ],
        },
      ],
    },
    {
      // A nested `peerDependencies` doesn't count
      code: `{ "config": { "peerDependencies": { "a": "1" } }, "peerDependenciesMeta": { "a": {} } }`,
      errors: [
        {
          column: 77,
          data: { dependencyName: 'a' },
          endColumn: 84,
          endLine: 1,
          line: 1,
          messageId: 'unnecessaryPeerDependency',
          suggestions: [
            {
              messageId: 'removePeerDependencyMeta',
              output: `{ "config": { "peerDependencies": { "a": "1" } }, "peerDependenciesMeta": {  } }`,
            },
          ],
        },
      ],
    },
    {
      // A dependency that's declared more than once is only reported once, on the last one
      code: `{ "peerDependenciesMeta": { "a": {}, "a": {} } }`,
      errors: [
        {
          column: 38,
          data: { dependencyName: 'a' },
          endColumn: 45,
          endLine: 1,
          line: 1,
          messageId: 'unnecessaryPeerDependency',
          suggestions: [
            {
              messageId: 'removePeerDependencyMeta',
              output: `{ "peerDependenciesMeta": { "a": {}  } }`,
            },
          ],
        },
      ],
    },
  ],
  valid: [
    '[]',
    '{ "peerDependenciesMeta": {} }',
    '{ "peerDependenciesMeta": null }',
    '{ "peerDependenciesMeta": "some-package" }',
    '{ "config": { "peerDependenciesMeta": { "some-package": { "optional": true } } } }',
    {
      code: '{ "peerDependenciesMeta": { "some-package": { "optional": true } } }',
      filename: 'not-a-package.json',
    },
    '{}',
    '{ "peerDependencies": [] }',
    '{ "peerDependenciesMeta": [] }',
    '{ "peerDependencies": { "123": "^1.0.0" } }',
    `{
	"peerDependencies": {
		"some-package": "^1.0.0"
	},
	"peerDependenciesMeta": {
		"some-package": {
      "optional": true
    }
  }
}
`,
    `{
	"peerDependencies": {
		"some-package": "^1.0.0"
	}
}
`,
    `{
	"peerDependencies": {
    "another-package": "^1.0.0",
		"some-package": "^1.0.0"
	},
	"peerDependenciesMeta": {
		"some-package": {
      "optional": true
    }
  }
}
`,
  ],
});
