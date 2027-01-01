import rule from '../../rules/exports-subpaths-style.ts';
import { ruleTester } from './ruleTester.ts';

ruleTester.run('exports-subpaths-style', rule, {
  invalid: [
    // ============================================================
    // Explicit mode (default) - implicit formats → explicit
    // ============================================================
    {
      code: `{ "exports": "./index.js" }`,
      errors: [
        {
          column: 14,
          endColumn: 26,
          endLine: 1,
          line: 1,
          messageId: 'preferExplicit',
        },
      ],
      output: `{ "exports": {
  ".": "./index.js"
} }`,
    },
    {
      code: `{
				"exports": {
					"import": "./index.mjs",
					"require": "./index.cjs"
				}
			}`,
      errors: [
        {
          column: 16,
          endColumn: 6,
          endLine: 5,
          line: 2,
          messageId: 'preferExplicit',
        },
      ],
      output: `{
				"exports": {
  ".": {
    "import": "./index.mjs",
    "require": "./index.cjs"
  }
}
			}`,
    },
    {
      code: `{ "exports": 123 }`,
      errors: [
        {
          column: 14,
          endColumn: 17,
          endLine: 1,
          line: 1,
          messageId: 'preferExplicit',
        },
      ],
      output: `{ "exports": {
  ".": 123
} }`,
    },
    {
      code: `{ "exports": true }`,
      errors: [
        {
          column: 14,
          endColumn: 18,
          endLine: 1,
          line: 1,
          messageId: 'preferExplicit',
        },
      ],
      output: `{ "exports": {
  ".": true
} }`,
    },
    // With explicit option
    {
      code: `{ "exports": "./index.js" }`,
      errors: [
        {
          column: 14,
          endColumn: 26,
          endLine: 1,
          line: 1,
          messageId: 'preferExplicit',
        },
      ],
      options: [{ prefer: 'explicit' }],
      output: `{ "exports": {
  ".": "./index.js"
} }`,
    },
    // publishConfig.exports with explicit option
    {
      code: `{
  "publishConfig": {
    "exports": "./index.js"
  }
}`,
      errors: [
        {
          column: 16,
          endColumn: 28,
          endLine: 3,
          line: 3,
          messageId: 'preferExplicit',
        },
      ],
      options: [{ prefer: 'explicit' }],
      output: `{
  "publishConfig": {
    "exports": {
  ".": "./index.js"
}
  }
}`,
    },
    // An empty object has no subpaths, so it's implicit
    {
      code: `{ "exports": {} }`,
      errors: [
        {
          column: 14,
          endColumn: 16,
          endLine: 1,
          line: 1,
          messageId: 'preferExplicit',
        },
      ],
      output: `{ "exports": {
  ".": {}
} }`,
    },
    // Both the top level and publishConfig
    {
      code: `{ "exports": "./a.js", "publishConfig": { "exports": "./b.js" } }`,
      errors: [
        {
          column: 14,
          endColumn: 22,
          endLine: 1,
          line: 1,
          messageId: 'preferExplicit',
        },
        {
          column: 54,
          endColumn: 62,
          endLine: 1,
          line: 1,
          messageId: 'preferExplicit',
        },
      ],
      output: `{ "exports": {
  ".": "./a.js"
}, "publishConfig": { "exports": {
  ".": "./b.js"
} } }`,
    },

    // ============================================================
    // Implicit mode - explicit formats → implicit
    // ============================================================
    {
      code: `{
				"exports": {
					".": "./index.js"
				}
			}`,
      errors: [
        {
          column: 16,
          endColumn: 6,
          endLine: 4,
          line: 2,
          messageId: 'preferImplicit',
        },
      ],
      options: [{ prefer: 'implicit' }],
      output: `{
				"exports": "./index.js"
			}`,
    },
    {
      code: `{
				"exports": {
					".": {
						"import": "./index.mjs",
						"require": "./index.cjs"
					}
				}
			}`,
      errors: [
        {
          column: 16,
          endColumn: 6,
          endLine: 7,
          line: 2,
          messageId: 'preferImplicit',
        },
      ],
      options: [{ prefer: 'implicit' }],
      output: `{
				"exports": {
  "import": "./index.mjs",
  "require": "./index.cjs"
}
			}`,
    },
    {
      code: `{
				"exports": {
					".": ["./index.js"]
				}
			}`,
      errors: [
        {
          column: 16,
          endColumn: 6,
          endLine: 4,
          line: 2,
          messageId: 'preferImplicit',
        },
      ],
      options: [{ prefer: 'implicit' }],
      output: `{
				"exports": [
  "./index.js"
]
			}`,
    },
    // publishConfig.exports with implicit option
    {
      code: `{
  "publishConfig": {
    "exports": {
      ".": "./index.js"
    }
  }
}`,
      errors: [
        {
          column: 16,
          endColumn: 6,
          endLine: 5,
          line: 3,
          messageId: 'preferImplicit',
        },
      ],
      options: [{ prefer: 'implicit' }],
      output: `{
  "publishConfig": {
    "exports": "./index.js"
  }
}`,
    },
  ],
  valid: [
    // ============================================================
    // Explicit mode (default) - already in explicit format
    // ============================================================
    `{
			"exports": {
				".": "./index.js"
			}
		}`,
    `{
			"exports": {
				".": {
					"import": "./index.mjs",
					"require": "./index.cjs"
				}
			}
		}`,
    `{
			"exports": {
				".": {
					"types": "./index.d.ts",
					"import": "./index.mjs",
					"require": "./index.cjs"
				}
			}
		}`,
    {
      code: `{
				"exports": {
					".": null
				}
			}`,
      options: [{ prefer: 'explicit' }],
    },
    // Multiple subpaths (can't be simplified)
    `{
			"exports": {
				".": "./index.js",
				"./util": "./util.js"
			}
		}`,
    // Root-level arrays are implicit format (not transformable)
    `{ "exports": ["./index.js"] }`,

    // ============================================================
    // Implicit mode - already in implicit format
    // ============================================================
    {
      code: `{ "exports": "./index.js" }`,
      options: [{ prefer: 'implicit' }],
    },
    {
      code: `{
				"exports": {
					"import": "./index.mjs",
					"require": "./index.cjs"
				}
			}`,
      options: [{ prefer: 'implicit' }],
    },
    // Multiple subpaths (can't be simplified)
    {
      code: `{
				"exports": {
					".": "./index.js",
					"./util": "./util.js"
				}
			}`,
      options: [{ prefer: 'implicit' }],
    },
    // Single non-root subpath (can't be simplified)
    {
      code: `{
				"exports": {
					"./foo": "./foo.js"
				}
			}`,
      options: [{ prefer: 'implicit' }],
    },
    // publishConfig.exports already uses explicit format
    {
      code: `{
  "publishConfig": {
      "exports": {
        ".": "./index.js"
      }
  }
}`,
      options: [{ prefer: 'explicit' }],
    },
    // publishConfig.exports already uses implicit format
    {
      code: `{
  "publishConfig": {
      "exports": {
        "import": "./index.mjs",
        "require": "./index.cjs"
      }
  }
}`,
      options: [{ prefer: 'implicit' }],
    },
    // Root-level arrays are implicit format
    {
      code: `{ "exports": ["./index.js"] }`,
      options: [{ prefer: 'implicit' }],
    },

    // ============================================================
    // Edge cases
    // ============================================================
    // Nested exports field (not at root level, ignored)
    {
      code: `{
				"nested": {
					"exports": "./index.js"
				}
			}`,
      options: [{ prefer: 'explicit' }],
    },
    // Nested exports field in publishConfig (only its direct property is checked)
    `{ "publishConfig": { "nested": { "exports": "./index.js" } } }`,
    `{ "nested": { "publishConfig": { "exports": "./index.js" } } }`,
    // No exports to check
    `{}`,
    `{ "publishConfig": {} }`,
    `{ "publishConfig": null }`,
    `{ "publishConfig": "exports" }`,
    `{ "publishConfig": [{ "exports": "./index.js" }] }`,
    `{ "publishConfig": { "exports": null } }`,
    // No "." subpath to simplify
    {
      code: `{ "exports": 123 }`,
      options: [{ prefer: 'implicit' }],
    },
    {
      code: `{ "exports": {} }`,
      options: [{ prefer: 'implicit' }],
    },
    // Only package.json files are checked
    { code: `{ "exports": "./index.js" }`, filename: 'not-a-package.json' },

    // ============================================================
    // Null targets have distinct Node.js semantics and must be
    // left alone. A top-level null disables the exports field
    // (legacy resolution); { ".": null } encapsulates the package
    // and makes every import fail with ERR_PACKAGE_PATH_NOT_EXPORTED.
    // ============================================================
    `{ "exports": null }`,
    {
      code: `{ "exports": null }`,
      options: [{ prefer: 'explicit' }],
    },
    {
      code: `{
				"exports": {
					".": null
				}
			}`,
      options: [{ prefer: 'implicit' }],
    },
  ],
});
