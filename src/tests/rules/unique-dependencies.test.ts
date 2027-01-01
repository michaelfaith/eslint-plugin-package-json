import rule from '../../rules/unique-dependencies.ts';
import { ruleTester } from './ruleTester.ts';

ruleTester.run('unique-dependencies', rule, {
  invalid: [
    {
      code: `{
		"bundleDependencies": ["abc", "abc"]
	}`,
      errors: [
        {
          column: 26,
          endColumn: 31,
          endLine: 2,
          line: 2,
          messageId: 'overridden',
          suggestions: [
            {
              messageId: 'remove',
              output: `{
		"bundleDependencies": [ "abc"]
	}`,
            },
          ],
        },
      ],
      filename: 'package.json',
    },
    {
      code: `{
		"bundledDependencies": ["abc", "abc"]
	}`,
      errors: [
        {
          column: 27,
          endColumn: 32,
          endLine: 2,
          line: 2,
          messageId: 'overridden',
          suggestions: [
            {
              messageId: 'remove',
              output: `{
		"bundledDependencies": [ "abc"]
	}`,
            },
          ],
        },
      ],
      filename: 'package.json',
    },
    // ...
    {
      code: `{
	"dependencies": {
		"abc": "1.2.3",
		"abc": "1.2.3"
	}
}`,
      errors: [
        {
          column: 3,
          endColumn: 8,
          endLine: 3,
          line: 3,
          messageId: 'overridden',
          suggestions: [
            {
              messageId: 'remove',
              output: `{
	"dependencies": {
\t\t
		"abc": "1.2.3"
	}
}`,
            },
          ],
        },
      ],
      filename: 'package.json',
    },
    // ...
    {
      code: `{
	"devDependencies": {
		"abc": "1.2.3",
		"abc": "1.2.3"
	}
}`,
      errors: [
        {
          column: 3,
          endColumn: 8,
          endLine: 3,
          line: 3,
          messageId: 'overridden',
          suggestions: [
            {
              messageId: 'remove',
              output: `{
	"devDependencies": {
\t\t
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
	"optionalDependencies": {
		"abc": "1.2.3",
		"abc": "1.2.3"
	}
}`,
      errors: [
        {
          column: 3,
          endColumn: 8,
          endLine: 3,
          line: 3,
          messageId: 'overridden',
          suggestions: [
            {
              messageId: 'remove',
              output: `{
	"optionalDependencies": {
\t\t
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
		"abc": "1.2.3",
		"abc": "1.2.3"
	}
}`,
      errors: [
        {
          column: 3,
          endColumn: 8,
          endLine: 3,
          line: 3,
          messageId: 'overridden',
          suggestions: [
            {
              messageId: 'remove',
              output: `{
	"peerDependencies": {
\t\t
		"abc": "1.2.3"
	}
}`,
            },
          ],
        },
      ],
      filename: 'package.json',
    },
    // ...
    // ...
    {
      code: `{
		"overrides": {"abc": "1.2.3", "abc": "1.2.3"}
	}`,
      errors: [
        {
          column: 17,
          endColumn: 22,
          endLine: 2,
          line: 2,
          messageId: 'overridden',
          suggestions: [
            {
              messageId: 'remove',
              output: `{
		"overrides": { "abc": "1.2.3"}
	}`,
            },
          ],
        },
      ],
      filename: 'package.json',
    },
    {
      code: `{
    "dependencies": {
		"abc": "1.2.3"
    },
	"peerDependencies": {
		"abc": "1.2.3"
	},
	"devDependencies": {
		"abc": "1.2.3"
	}
}`,
      errors: [
        {
          column: 3,
          endColumn: 17,
          endLine: 6,
          line: 6,
          messageId: 'crossGroupDuplicate',
          suggestions: [
            {
              messageId: 'remove',
              output: `{
    "dependencies": {
		"abc": "1.2.3"
    },
	"peerDependencies": {
\t\t
	},
	"devDependencies": {
		"abc": "1.2.3"
	}
}`,
            },
          ],
        },
        {
          column: 3,
          endColumn: 17,
          endLine: 9,
          line: 9,
          messageId: 'crossGroupDuplicate',
          suggestions: [
            {
              messageId: 'remove',
              output: `{
    "dependencies": {
		"abc": "1.2.3"
    },
	"peerDependencies": {
		"abc": "1.2.3"
	},
	"devDependencies": {
\t\t
	}
}`,
            },
          ],
        },
      ],
      filename: 'package.json',
    },
    ...['devDependencies', 'peerDependencies'].map((dependencyType) => ({
      code: `{
    "dependencies": {
		"abc": "1.2.3"
    },
	"${dependencyType}": {
		"abc": "1.2.3"
	}
}`,
      errors: [
        {
          column: 3,
          endColumn: 17,
          endLine: 6,
          line: 6,
          messageId: 'crossGroupDuplicate',
          suggestions: [
            {
              messageId: 'remove',
              output: `{
    "dependencies": {
		"abc": "1.2.3"
    },
	"${dependencyType}": {
\t\t
	}
}`,
            },
          ],
        },
      ],
      filename: 'package.json',
    })),
    {
      code: `{
	"dependencies": {
		"abc": "1.2.3"
	},
	"peerDependencies": {
		"abc": "1.2.3"
	},
	"peerDependenciesMeta": {
		"abc": {
			"optional": false
		}
	}
}`,
      errors: [
        {
          column: 3,
          endColumn: 17,
          endLine: 6,
          line: 6,
          messageId: 'crossGroupDuplicate',
          suggestions: [
            {
              messageId: 'remove',
              output: `{
	"dependencies": {
		"abc": "1.2.3"
	},
	"peerDependencies": {
\t\t
	},
	"peerDependenciesMeta": {
		"abc": {
			"optional": false
		}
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
	"dependencies": {
		"abc": "1.2.3"
	},
	"peerDependencies": {
		"abc": "1.2.3"
	},
	"peerDependenciesMeta": {
		"123": {
			"optional": true
		}
	}
}`,
      errors: [
        {
          column: 3,
          endColumn: 17,
          endLine: 6,
          line: 6,
          messageId: 'crossGroupDuplicate',
          suggestions: [
            {
              messageId: 'remove',
              output: `{
	"dependencies": {
		"abc": "1.2.3"
	},
	"peerDependencies": {
\t\t
	},
	"peerDependenciesMeta": {
		"123": {
			"optional": true
		}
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
	"dependencies": {
		"abc": "1.2.3"
	},
	"peerDependencies": {
		"abc": "1.2.3"
	},
	"peerDependenciesMeta": {
		"abc": []
	}
}`,
      errors: [
        {
          column: 3,
          endColumn: 17,
          endLine: 6,
          line: 6,
          messageId: 'crossGroupDuplicate',
          suggestions: [
            {
              messageId: 'remove',
              output: `{
	"dependencies": {
		"abc": "1.2.3"
	},
	"peerDependencies": {
\t\t
	},
	"peerDependenciesMeta": {
		"abc": []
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
	"dependencies": {
		"abc": "1.2.3"
	},
	"devDependencies": {
		"abc": "1.2.3"
	},
	"peerDependencies": {
		"abc": "1.2.3"
	},
	"peerDependenciesMeta": {
		"abc": {
			"optional": true
		}
	}
}`,
      errors: [
        {
          column: 3,
          endColumn: 17,
          endLine: 6,
          line: 6,
          messageId: 'crossGroupDuplicate',
          suggestions: [
            {
              messageId: 'remove',
              output: `{
	"dependencies": {
		"abc": "1.2.3"
	},
	"devDependencies": {
\t\t
	},
	"peerDependencies": {
		"abc": "1.2.3"
	},
	"peerDependenciesMeta": {
		"abc": {
			"optional": true
		}
	}
}`,
            },
          ],
        },
      ],
      filename: 'package.json',
    },
    // Every earlier duplicate is reported, and non-string elements are ignored
    {
      code: `{
  "bundleDependencies": [1, "abc", 1, "abc", null, null, "abc"]
}`,
      errors: [
        {
          column: 29,
          endColumn: 34,
          endLine: 2,
          line: 2,
          messageId: 'overridden',
          suggestions: [
            {
              messageId: 'remove',
              output: `{
  "bundleDependencies": [1,  1, "abc", null, null, "abc"]
}`,
            },
          ],
        },
        {
          column: 39,
          endColumn: 44,
          endLine: 2,
          line: 2,
          messageId: 'overridden',
          suggestions: [
            {
              messageId: 'remove',
              output: `{
  "bundleDependencies": [1, "abc", 1,  null, null, "abc"]
}`,
            },
          ],
        },
      ],
    },
    // Every duplicate within a group is also checked against `dependencies`
    {
      code: `{
  "devDependencies": {
    "abc": "1.0.0",
    "abc": "2.0.0"
  },
  "dependencies": {
    "abc": "1.0.0"
  }
}`,
      errors: [
        {
          column: 5,
          endColumn: 10,
          endLine: 3,
          line: 3,
          messageId: 'overridden',
          suggestions: [
            {
              messageId: 'remove',
              output: `{
  "devDependencies": {
    
    "abc": "2.0.0"
  },
  "dependencies": {
    "abc": "1.0.0"
  }
}`,
            },
          ],
        },
        {
          column: 5,
          endColumn: 19,
          endLine: 3,
          line: 3,
          messageId: 'crossGroupDuplicate',
          suggestions: [
            {
              messageId: 'remove',
              output: `{
  "devDependencies": {
    
    "abc": "2.0.0"
  },
  "dependencies": {
    "abc": "1.0.0"
  }
}`,
            },
          ],
        },
        {
          column: 5,
          endColumn: 19,
          endLine: 4,
          line: 4,
          messageId: 'crossGroupDuplicate',
          suggestions: [
            {
              messageId: 'remove',
              output: `{
  "devDependencies": {
    "abc": "1.0.0"
    
  },
  "dependencies": {
    "abc": "1.0.0"
  }
}`,
            },
          ],
        },
      ],
    },
    // Values in `peerDependenciesMeta` that don't make the peer dependency optional
    ...['[]', '{ "abc": {} }', '{ "abc": { "optional": "true" } }'].map((meta) => ({
      code: `{
  "dependencies": { "abc": "1.0.0" },
  "peerDependencies": { "abc": "1.0.0" },
  "peerDependenciesMeta": ${meta}
}`,
      errors: [
        {
          column: 25,
          endColumn: 39,
          endLine: 3,
          line: 3,
          messageId: 'crossGroupDuplicate',
          suggestions: [
            {
              messageId: 'remove',
              output: `{
  "dependencies": { "abc": "1.0.0" },
  "peerDependencies": {  },
  "peerDependenciesMeta": ${meta}
}`,
            },
          ],
        },
      ],
    })),
  ],

  valid: [
    `{}`,
    `{
	"dependencies": {}
}`,
    `{
	"dependencies": {
		"abc": "1.2.3"
	}
}`,
    `{
	"dependencies": {
		"abc": "1.2.3",
		"def": "1.2.3"
	}
}`,
    `{
	"devDependencies": {}
}`,
    `{
	"devDependencies": {
		"abc": "1.2.3"
	}
}`,
    `{
	"devDependencies": {
		"abc": "1.2.3"
	},
    "peerDependencies": {
		"abc": "1.2.3"
	}
}`,
    `{
	"devDependencies": {
		"abc": "1.2.3",
		"def": "1.2.3"
	}
}`,
    `{
	"peerDependencies": {}
}`,
    `{
	"peerDependencies": {
		"abc": "1.2.3"
	}
}`,
    `{
	"peerDependencies": {
		"abc": "1.2.3",
		"def": "1.2.3"
	}
}`,
    `{
	"optionalDependencies": {}
}`,
    `{
	"optionalDependencies": {
		"abc": "1.2.3"
	}
}`,
    `{
	"optionalDependencies": {
		"abc": "1.2.3",
		"def": "1.2.3"
	}
}`,
    `{
	"overrides": {}
}`,
    `{
	"overrides": {
    "abc": "1.2.3"
  }
}`,
    `{
	"overrides": {
    "abc": "1.2.3",
    "def": "1.2.3"
  }
}`,
    `{
	"unrelated": ["abc", "abc"]
}`,
    `{
	"unrelated": {
		"abc": "1.2.3",
		"abc": "1.2.3"
	}
}`,
    `{
	"dependencies": {
		"abc": "1.2.3"
	},
	"peerDependencies": {
		"abc": "1.2.3"
	},
	"peerDependenciesMeta": {
		"abc": {
			"optional": true
		}
	}
}`,
    `{
	"peerDependenciesMeta": {
		"abc": {
			"optional": true
		}
	},
	"peerDependencies": {
		"abc": "1.2.3"
	},
	"dependencies": {
		"abc": "1.2.3"
	}
}`,
    // Nested somewhere other than the top level
    `{
  "config": {
    "dependencies": { "abc": "1.0.0", "abc": "1.0.0" },
    "devDependencies": { "abc": "1.0.0" }
  }
}`,
    // Only `devDependencies` and `peerDependencies` are checked against `dependencies`
    `{
  "dependencies": { "abc": "1.0.0" },
  "optionalDependencies": { "abc": "1.0.0" },
  "overrides": { "abc": "1.0.0" },
  "bundleDependencies": ["abc"]
}`,
    // Any of the duplicate entries can make the peer dependency optional
    `{
  "dependencies": { "abc": "1.0.0" },
  "peerDependencies": { "abc": "1.0.0" },
  "peerDependenciesMeta": {
    "abc": { "optional": true },
    "abc": { "optional": false }
  }
}`,
    // Values of the wrong type
    `[]`,
    `{ "dependencies": "abc", "devDependencies": { "abc": "1.0.0" } }`,
    `{ "dependencies": ["abc"], "devDependencies": { "abc": "1.0.0" } }`,
    `{ "dependencies": { "abc": "1.0.0" }, "devDependencies": null, "peerDependencies": ["abc"] }`,
    `{ "bundleDependencies": true }`,
    {
      code: `{ "dependencies": { "abc": "1.0.0", "abc": "1.0.0" } }`,
      filename: 'not-a-package.json',
    },
  ],
});
