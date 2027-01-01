import rule from '../../rules/sort-collections.ts';
import { ruleTester } from './ruleTester.ts';

ruleTester.run('sort-collections', rule, {
  invalid: [
    {
      code: `{
  "scripts": {
    "watch": "webpack-dev-server",
    "build": "webpack"
  }
}`,
      errors: [
        {
          column: 14,
          data: { key: 'scripts' },
          endColumn: 4,
          endLine: 5,
          line: 2,
          messageId: 'unsortedScripts',
        },
      ],
      filename: 'package.json',
      output: `{
  "scripts": {
    "build": "webpack",
    "watch": "webpack-dev-server"
  }
}`,
    },
    {
      code: `{
	"scripts": {
		"build": "webpack",
		"postwatch": "echo test",
		"prebuild": "echo test",
		"watch": "webpack-dev-server"
	}
}`,
      errors: [
        {
          column: 13,
          data: { key: 'scripts' },
          endColumn: 3,
          endLine: 7,
          line: 2,
          messageId: 'unsortedScripts',
        },
      ],
      filename: 'package.json',
      output: `{
	"scripts": {
		"prebuild": "echo test",
		"build": "webpack",
		"watch": "webpack-dev-server",
		"postwatch": "echo test"
	}
}`,
    },
    {
      code: `{
	"scripts": {
		"postbuild": "echo test",
		"build": "echo test"
	}
}`,
      errors: [
        {
          column: 13,
          data: { key: 'scripts' },
          endColumn: 3,
          endLine: 5,
          line: 2,
          messageId: 'unsortedScripts',
        },
      ],
      filename: 'package.json',
      output: `{
	"scripts": {
		"build": "echo test",
		"postbuild": "echo test"
	}
}`,
    },
    {
      code: `{
	"scripts": {
		"build": "echo test",
		"prebuild": "echo test"
	}
}`,
      errors: [
        {
          column: 13,
          data: { key: 'scripts' },
          endColumn: 3,
          endLine: 5,
          line: 2,
          messageId: 'unsortedScripts',
        },
      ],
      filename: 'package.json',
      output: `{
	"scripts": {
		"prebuild": "echo test",
		"build": "echo test"
	}
}`,
    },
    {
      code: `{
	"scripts": {
		"prebuild": "echo test",
		"postbuild": "echo test"
	}
}`,
      errors: [
        {
          column: 13,
          data: { key: 'scripts' },
          endColumn: 3,
          endLine: 5,
          line: 2,
          messageId: 'unsortedScripts',
        },
      ],
      filename: 'package.json',
      output: `{
	"scripts": {
		"postbuild": "echo test",
		"prebuild": "echo test"
	}
}`,
    },
    {
      code: `{
	"scripts": {
		"postinstall": "echo test",
		"preinstall": "echo test"
	}
}`,
      errors: [
        {
          column: 13,
          data: { key: 'scripts' },
          endColumn: 3,
          endLine: 5,
          line: 2,
          messageId: 'unsortedScripts',
        },
      ],
      filename: 'package.json',
      output: `{
	"scripts": {
		"preinstall": "echo test",
		"postinstall": "echo test"
	}
}`,
    },
    {
      code: `{
  "exports": {
    "./package.json": "./package.json",
    ".": {
      "import": "./index.mjs",
      "require": "./index.js",
      "types": "./index.d.ts"
    }
  }
}`,
      errors: [
        {
          column: 14,
          data: { key: 'exports' },
          endColumn: 4,
          endLine: 9,
          line: 2,
          messageId: 'unsortedKeys',
        },
      ],
      filename: 'package.json',
      name: 'exports: sorted when explicitly configured',
      options: [['exports']],
      output: `{
  "exports": {
    ".": {
      "import": "./index.mjs",
      "require": "./index.js",
      "types": "./index.d.ts"
    },
    "./package.json": "./package.json"
  }
}`,
    },
    {
      code: `{
	"pnpm": {
		"patchedDependencies": {
			"typescript@4.8.4": "patches/typescript@4.8.4.patch",
			"eslint-plugin-package-json@0.31.0": "patches/eslint-plugin-package-json@0.31.0.patch"
		}
	}
}`,
      errors: [
        {
          column: 26,
          data: { key: 'pnpm.patchedDependencies' },
          endColumn: 4,
          endLine: 6,
          line: 3,
          messageId: 'unsortedKeys',
        },
      ],
      filename: 'package.json',
      options: [['pnpm.patchedDependencies']],
      output: `{
	"pnpm": {
		"patchedDependencies": {
			"eslint-plugin-package-json@0.31.0": "patches/eslint-plugin-package-json@0.31.0.patch",
			"typescript@4.8.4": "patches/typescript@4.8.4.patch"
		}
	}
}`,
    },
    {
      code: `{
  "pnpm": {
    "peerDependencyRules": {
      "allowedVersions": {
        "vue": "2",
        "react": "17"
      }
    }
  }
}`,
      errors: [
        {
          column: 26,
          data: { key: 'pnpm.peerDependencyRules.allowedVersions' },
          endColumn: 8,
          endLine: 7,
          line: 4,
          messageId: 'unsortedKeys',
        },
      ],
      filename: 'package.json',
      options: [['pnpm.peerDependencyRules.allowedVersions']],
      output: `{
  "pnpm": {
    "peerDependencyRules": {
      "allowedVersions": {
        "react": "17",
        "vue": "2"
      }
    }
  }
}`,
    },
    {
      code: `{
  "nx": {
    "affected": {},
    "npmScope": "test"
  }
}`,
      errors: [
        {
          column: 9,
          data: { key: 'nx' },
          endColumn: 4,
          endLine: 5,
          line: 2,
          messageId: 'unsortedOrder',
        },
      ],
      filename: 'package.json',
      name: 'custom order: listed keys follow the specified order',
      options: [[{ key: 'nx', order: ['npmScope', 'affected'] }]],
      output: `{
  "nx": {
    "npmScope": "test",
    "affected": {}
  }
}`,
    },
    {
      code: `{
	"nx": {
		"workspaceLayout": {},
		"affected": {},
		"npmScope": "test"
	}
}`,
      errors: [
        {
          column: 8,
          data: { key: 'nx' },
          endColumn: 3,
          endLine: 6,
          line: 2,
          messageId: 'unsortedOrder',
        },
      ],
      filename: 'package.json',
      name: 'custom order: unlisted keys appended in lexicographical order',
      options: [[{ key: 'nx', order: ['npmScope', 'affected'] }]],
      output: `{
	"nx": {
		"npmScope": "test",
		"affected": {},
		"workspaceLayout": {}
	}
}`,
    },
    {
      code: `{
	"scripts": {
		"build": "echo build",
		"prebuild": "echo prebuild",
		"postbuild": "echo postbuild",
		"watch": "echo watch"
	}
}`,
      errors: [
        {
          column: 13,
          data: { key: 'scripts' },
          endColumn: 3,
          endLine: 7,
          line: 2,
          messageId: 'unsortedOrder',
        },
      ],
      filename: 'package.json',
      name: 'custom order on scripts keeps unlisted keys lifecycle-aware',
      options: [[{ key: 'scripts', order: ['watch'] }]],
      output: `{
	"scripts": {
		"watch": "echo watch",
		"prebuild": "echo prebuild",
		"build": "echo build",
		"postbuild": "echo postbuild"
	}
}`,
    },
    {
      code: `{
  "contributors": [
    {
      "url": "https://example.com/bob",
      "name": "Bob",
      "email": "bob@example.com"
    },
    {
      "email": "alice@example.com",
      "name": "Alice"
    }
  ]
}`,
      errors: [
        {
          column: 5,
          data: { key: 'contributors.*' },
          endColumn: 6,
          endLine: 7,
          line: 3,
          messageId: 'unsortedOrder',
        },
        {
          column: 5,
          data: { key: 'contributors.*' },
          endColumn: 6,
          endLine: 11,
          line: 8,
          messageId: 'unsortedOrder',
        },
      ],
      filename: 'package.json',
      name: 'wildcard: custom order applies to each object in the array',
      options: [[{ key: 'contributors.*', order: ['name', 'email', 'url'] }]],
      output: `{
  "contributors": [
    {
      "name": "Bob",
      "email": "bob@example.com",
      "url": "https://example.com/bob"
    },
    {
      "name": "Alice",
      "email": "alice@example.com"
    }
  ]
}`,
    },
    {
      code: `{
  "contributors": [
    {
      "url": "https://example.com/bob",
      "name": "Bob",
      "email": "bob@example.com"
    },
    {
      "email": "alice@example.com",
      "name": "Alice"
    }
  ]
}`,
      errors: [
        {
          column: 5,
          data: { key: 'contributors.*' },
          endColumn: 6,
          endLine: 7,
          line: 3,
          messageId: 'unsortedOrder',
        },
        {
          column: 5,
          data: { key: 'contributors.*' },
          endColumn: 6,
          endLine: 11,
          line: 8,
          messageId: 'unsortedOrder',
        },
      ],
      filename: 'package.json',
      name: 'wildcard: unlisted keys appended in lexicographical order',
      options: [[{ key: 'contributors.*', order: ['name', 'url'] }]],
      output: `{
  "contributors": [
    {
      "name": "Bob",
      "url": "https://example.com/bob",
      "email": "bob@example.com"
    },
    {
      "name": "Alice",
      "email": "alice@example.com"
    }
  ]
}`,
    },
    {
      code: `{
  "contributors": [
    {
      "name": "Bob",
      "email": "bob@example.com"
    }
  ]
}`,
      errors: [
        {
          column: 5,
          data: { key: 'contributors.*' },
          endColumn: 6,
          endLine: 6,
          line: 3,
          messageId: 'unsortedKeys',
        },
      ],
      filename: 'package.json',
      name: 'wildcard: string entry sorts each object in the array lexicographically',
      options: [['contributors.*']],
      output: `{
  "contributors": [
    {
      "email": "bob@example.com",
      "name": "Bob"
    }
  ]
}`,
    },
    {
      code: `{
	"funding": [
		"https://example.com/donate",
		{
			"url": "https://github.com/sponsors/bob",
			"type": "github"
		}
	]
}`,
      errors: [
        {
          column: 3,
          data: { key: 'funding.*' },
          endColumn: 4,
          endLine: 7,
          line: 4,
          messageId: 'unsortedKeys',
        },
      ],
      filename: 'package.json',
      name: 'wildcard: non-object elements are ignored',
      options: [['funding.*']],
      output: `{
	"funding": [
		"https://example.com/donate",
		{
			"type": "github",
			"url": "https://github.com/sponsors/bob"
		}
	]
}`,
    },
    {
      code: `{
  "devEngines": {
    "runtime": [
      {
        "version": ">=24",
        "name": "node"
      },
      {
        "name": "bun",
        "version": ">=1"
      }
    ]
  }
}`,
      errors: [
        {
          column: 7,
          data: { key: 'devEngines.runtime.*' },
          endColumn: 8,
          endLine: 7,
          line: 4,
          messageId: 'unsortedOrder',
        },
      ],
      filename: 'package.json',
      name: 'wildcard: works with a nested array key',
      options: [[{ key: 'devEngines.runtime.*', order: ['name', 'version', 'onFail'] }]],
      output: `{
  "devEngines": {
    "runtime": [
      {
        "name": "node",
        "version": ">=24"
      },
      {
        "name": "bun",
        "version": ">=1"
      }
    ]
  }
}`,
    },
    {
      code: `{
  "keywords": ["typescript", "eslint", "package-json"]
}`,
      errors: [
        {
          column: 15,
          data: { key: 'keywords' },
          endColumn: 55,
          endLine: 2,
          line: 2,
          messageId: 'unsortedElements',
        },
      ],
      name: 'string arrays: default collections are sorted lexicographically',
      output: `{
  "keywords": [
    "eslint",
    "package-json",
    "typescript"
  ]
}`,
    },
    {
      code: `{
  "platforms": ["zebra", "win32", "alpha", "darwin"]
}`,
      errors: [
        {
          column: 16,
          data: { key: 'platforms' },
          endColumn: 53,
          endLine: 2,
          line: 2,
          messageId: 'unsortedElementsCustom',
        },
      ],
      name: 'string arrays: custom order precedes lexicographical unlisted values',
      options: [[{ key: 'platforms', order: ['win32', 'darwin'] }]],
      output: `{
  "platforms": [
    "win32",
    "darwin",
    "alpha",
    "zebra"
  ]
}`,
    },
    {
      code: `{
  "files": ["z.txt", "a.txt"]
}`.replaceAll('\n', '\r\n'),
      errors: [
        {
          column: 12,
          data: { key: 'files' },
          endColumn: 30,
          endLine: 2,
          line: 2,
          messageId: 'unsortedElements',
        },
      ],
      name: 'string arrays: replacement preserves CRLF newlines',
      output: `{
  "files": [
    "a.txt",
    "z.txt"
  ]
}`.replaceAll('\n', '\r\n'),
    },
    {
      code: `{
  "os": ["win32", "!darwin"]
}`,
      errors: [
        {
          column: 9,
          data: { key: 'os' },
          endColumn: 29,
          endLine: 2,
          line: 2,
          messageId: 'unsortedElements',
        },
      ],
      name: 'string arrays: negated values outside of files are still sorted',
      output: `{
  "os": [
    "!darwin",
    "win32"
  ]
}`,
    },
    {
      code: `{
	"files": ["z.txt", "a.txt"]
}`,
      errors: [
        {
          column: 11,
          data: { key: 'files' },
          endColumn: 29,
          endLine: 2,
          line: 2,
          messageId: 'unsortedElements',
        },
      ],
      name: 'string arrays: replacement preserves tab indentation',
      output: `{
	"files": [
		"a.txt",
		"z.txt"
	]
}`,
    },
  ],

  valid: [
    {
      code: `{
  "exports": {
    "types": "./index.d.ts",
    "import": "./index.mjs",
    "default": "./index.js"
  }
}`,
      filename: 'package.json',
      name: 'exports: conditions are not sorted by default',
    },
    {
      code: `{
	"scripts": {
		"build": "webpack",
		"watch": "webpack-dev-server"
	}
}`,
      filename: 'package.json',
    },
    // ignore if custom include rule
    {
      code: `{
	"scripts": {
		"build": "webpack",
		"watch": "webpack-dev-server"
	}
}`,
      filename: 'package.json',
      options: [['devDependencies']],
    },
    {
      code: `{
		"scripts": { "watch": "out of order...", "build": "but okay" }
}`,
      filename: 'not-a-package.json',
      options: [['devDependencies']],
    },
    {
      code: `{
	"scripts": {
		"lint": "echo test",
        "poster": "echo test"
	}
}`,
    },
    {
      code: `{
	"scripts": {
		"pretest": "echo test",
        "watch": "echo test"
	}
}`,
    },
    {
      code: `{
	"scripts": {
        "postwatch": "echo test",
		"pretest": "echo test"
	}
}`,
    },
    {
      code: `{
	"scripts": {
        "prebuild": "echo test",
		"build": "echo test",
        "postbuild": "echo test"
	}
}`,
    },
    {
      code: `{
	"scripts": {
        "preinstall": "echo test",
        "postinstall": "echo test"
	}
}`,
    },
    {
      code: `{
	"nested": {
		"devDependencies": {
			"typescript": "4.8.4",
			"eslint-plugin-package-json": "0.31.0"
		}
	}
}`,
    },
    {
      code: `{
	"pnpm": {
		"patchedDependencies": {
			"eslint-plugin-package-json@0.31.0": "patches/eslint-plugin-package-json@0.31.0.patch",
			"typescript@4.8.4": "patches/typescript@4.8.4.patch"
		}
	}
}`,
    },
    {
      code: `{
	"pnpm": {
		"peerDependencyRules": {
            "allowedVersions": {
                "vue": "2",
                "react": "17"
            }
		}
	}
}`,
    },
    {
      code: `{
	"pnpm": {
		"peerDependencyRules": {
            "allowedVersions": {
                "react": "17",
                "vue": "2"
            }
		}
	}
}`,
      options: [['pnpm.peerDependencyRules.allowedVersions']],
    },

    {
      code: `{
  "foo": [
    {
      "bar": {
        "b": 2,
        "a": 1
      }
    }
  ]
}`,
      options: [['foo.bar']],
    },
    {
      code: `{
  "foo": [
    {
      "bar": {
        "b": 2,
        "a": 1
      }
    }
  ]
}`,
      options: [['foo.0.bar']],
    },
    {
      code: `{
  "foo": [
    {
      "bar": {
        "b": 2,
        "a": 1
      }
    }
  ]
}`,
      name: 'wildcard: only supported as the last segment',
      options: [['foo.*.bar']],
    },
    // custom order: already in the specified order
    {
      code: `{
	"nx": {
		"npmScope": "test",
		"affected": {}
	}
}`,
      filename: 'package.json',
      name: 'custom order: already in the specified order',
      options: [[{ key: 'nx', order: ['npmScope', 'affected'] }]],
    },
    // custom order: unlisted keys already appended lexicographically
    {
      code: `{
	"nx": {
		"npmScope": "test",
		"affected": {},
		"workspaceLayout": {}
	}
}`,
      filename: 'package.json',
      name: 'custom order: unlisted keys already appended lexicographically',
      options: [[{ key: 'nx', order: ['npmScope', 'affected'] }]],
    },
    // mixed array: string entries and object entries coexist
    {
      code: `{
	"devDependencies": {
		"a": "1",
		"b": "2"
	},
	"nx": {
		"npmScope": "test",
		"affected": {}
	}
}`,
      filename: 'package.json',
      name: 'mixed array: string entries and object entries coexist',
      options: [['devDependencies', { key: 'nx', order: ['npmScope', 'affected'] }]],
    },
    // custom order on `scripts`: listed key first, unlisted keys already in
    // lifecycle-aware order
    {
      code: `{
	"scripts": {
		"watch": "echo watch",
		"prebuild": "echo prebuild",
		"build": "echo build",
		"postbuild": "echo postbuild"
	}
}`,
      filename: 'package.json',
      name: 'custom order on scripts with unlisted keys already lifecycle-sorted',
      options: [[{ key: 'scripts', order: ['watch'] }]],
    },
    {
      code: `{
  "contributors": [
    {
      "name": "Bob",
      "email": "bob@example.com",
      "url": "https://example.com/bob"
    },
    "Alice <alice@example.com>"
  ]
}`,
      name: 'wildcard: objects in the array already in the specified order',
      options: [[{ key: 'contributors.*', order: ['name', 'email', 'url'] }]],
    },
    {
      code: `{
  "contributors": [
    {
      "name": "Bob",
      "email": "bob@example.com"
    }
  ]
}`,
      name: 'wildcard: objects in the array are not sorted without it',
      options: [['contributors']],
    },
    {
      code: `{
  "nx": {
    "affected": {
      "b": 2,
      "a": 1
    }
  }
}`,
      name: 'wildcard: does not match the properties of an object',
      options: [['nx.*']],
    },
    {
      code: `{
  "foo": [
    [
      {
        "b": 2,
        "a": 1
      }
    ]
  ]
}`,
      name: 'wildcard: only matches objects directly inside the array',
      options: [['foo.*']],
    },
    {
      code: `{
  "keywords": ["eslint", "package-json", "typescript"]
}`,
      name: 'string arrays: already lexicographically sorted',
    },
    {
      code: `{
  "keywords": ["duplicate", "duplicate"]
}`,
      name: 'string arrays: duplicate values are already sorted',
    },
    {
      code: `{
  "platforms": ["win32", "darwin", "alpha", "zebra"]
}`,
      name: 'string arrays: already in custom order with unlisted values sorted',
      options: [[{ key: 'platforms', order: ['win32', 'darwin'] }]],
    },
    {
      code: `{
  "files": []
}`,
      name: 'string arrays: empty array is ignored',
    },
    {
      code: `{
  "files": ["only-one"]
}`,
      name: 'string arrays: single element array is ignored',
    },
    {
      code: `{
  "files": ["z.txt", 1, "a.txt"]
}`,
      name: 'string arrays: arrays containing non-string values are ignored',
    },
    {
      code: `{
  "other": ["z", "a"]
}`,
      name: 'string arrays: properties not included in the options are ignored',
      options: [['files']],
    },
    {
      code: `{
  "files": [["z.txt", "a.txt"]]
}`,
      name: 'string arrays: nested arrays are not treated as collections',
    },
    {
      code: `{
  "files": [
    {
      "keywords": ["z", "a"]
    }
  ]
}`,
      name: 'string arrays: properties nested in array elements are not sorted',
      options: [['keywords']],
    },
    {
      code: `{
  "files": ["lib", "!lib/**/*.test.js", "dist"]
}`,
      name: 'string arrays: files containing a negated pattern is ignored',
    },
    {
      code: `{
  "files": ["lib", "!lib/**/*.test.js", "dist"]
}`,
      name: 'string arrays: files containing a negated pattern is ignored with a custom order',
      options: [[{ key: 'files', order: ['dist'] }]],
    },
    {
      code: `{
  "scripts": { "watch": "webpack-dev-server", "build": "webpack" },
  "keywords": ["z", "a"]
}`,
      filename: 'not-a-package.json',
      name: 'files other than package.json are ignored',
    },
    {
      code: `{
  "dependencies": "z",
  "files": { "a": ["z", "a"], "z": "z" },
  "keywords": "z",
  "os": null,
  "scripts": 1
}`,
      name: 'values that are not collections are ignored',
    },
    {
      code: `{
  "config": {
    "keywords": ["z", "a"]
  }
}`,
      name: 'string arrays: nested properties only match their full path',
    },
    {
      code: '{}',
      name: 'empty object is ignored',
    },
    {
      code: '[{ "b": 2, "a": 1 }, ["z", "a"]]',
      name: 'collections inside a root array are ignored',
    },
    {
      code: `{
  "scripts": [{ "b": "echo b", "a": "echo a" }]
}`,
      name: 'wildcard: objects in a scripts array are ignored',
      options: [['scripts.*']],
    },
  ],
});
