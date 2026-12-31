import rule from '../../rules/order-properties.ts';
import { legacyRuleTester } from './ruleTester.ts';

legacyRuleTester.run('order-properties', rule, {
  invalid: [
    {
      code: `{
	"main": "index.js",
	"homepage": "https://example.com",
	"version": "1.0.0",
	"name": "order-sort-package-json-implicit",
	"repository": {
		"type": "git",
		"url": "git+https://github.com/fake/github.git"
	}
}
`,
      errors: [
        {
          column: 2,
          data: { property: 'main' },
          endColumn: 20,
          endLine: 2,
          line: 2,
          messageId: 'incorrectOrder',
        },
      ],
      filename: 'package.json',
      output: `{
	"name": "order-sort-package-json-implicit",
	"version": "1.0.0",
	"homepage": "https://example.com",
	"repository": {
		"type": "git",
		"url": "git+https://github.com/fake/github.git"
	},
	"main": "index.js"
}
`,
    },
    {
      code: `{
	"name": "error-not-started-at-first",
	"main": "index.js",
	"homepage": "https://example.com",
	"version": "1.0.0",
	"repository": {
		"type": "git",
		"url": "git+https://github.com/fake/github.git"
	}
}
`,
      errors: [
        {
          column: 2,
          data: { property: 'main' },
          endColumn: 20,
          endLine: 3,
          line: 3,
          messageId: 'incorrectOrder',
        },
      ],
      filename: 'package.json',
      output: `{
	"name": "error-not-started-at-first",
	"version": "1.0.0",
	"homepage": "https://example.com",
	"repository": {
		"type": "git",
		"url": "git+https://github.com/fake/github.git"
	},
	"main": "index.js"
}
`,
    },
    {
      code: `{
	"main": "index.js",
	"homepage": "https://example.com",
	"version": "1.0.0",
	"name": "do-not-sort-sub-keys",
	"repository": {
		"url": "git+https://github.com/fake/github.git",
		"type": "git"
	}
}
`,
      errors: [
        {
          column: 2,
          data: { property: 'main' },
          endColumn: 20,
          endLine: 2,
          line: 2,
          messageId: 'incorrectOrder',
        },
      ],
      filename: 'package.json',
      output: `{
	"name": "do-not-sort-sub-keys",
	"version": "1.0.0",
	"homepage": "https://example.com",
	"repository": {
		"url": "git+https://github.com/fake/github.git",
		"type": "git"
	},
	"main": "index.js"
}
`,
    },
    {
      code: `{
  "main": "index.js",
  "homepage": "https://example.com",
  "version": "1.0.0",
  "name": "respect-indent",
  "repository": {
    "type": "git",
    "url": "git+https://github.com/fake/github.git"
  }
}
`,
      errors: [
        {
          column: 3,
          data: { property: 'main' },
          endColumn: 21,
          endLine: 2,
          line: 2,
          messageId: 'incorrectOrder',
        },
      ],
      filename: 'package.json',
      output: `{
  "name": "respect-indent",
  "version": "1.0.0",
  "homepage": "https://example.com",
  "repository": {
    "type": "git",
    "url": "git+https://github.com/fake/github.git"
  },
  "main": "index.js"
}
`,
    },
    {
      code: `{
	"main": "index.js",
	"homepage": "https://example.com",
	"version": "1.0.0",
	"name": "order-sort-package-json-explicit",
	"repository": {
		"type": "git",
		"url": "git+https://github.com/fake/github.git"
	}
}
`,
      errors: [
        {
          column: 2,
          data: { property: 'main' },
          endColumn: 20,
          endLine: 2,
          line: 2,
          messageId: 'incorrectOrder',
        },
      ],
      filename: 'package.json',
      options: [{ order: 'sort-package-json' }],
      output: `{
	"name": "order-sort-package-json-explicit",
	"version": "1.0.0",
	"homepage": "https://example.com",
	"repository": {
		"type": "git",
		"url": "git+https://github.com/fake/github.git"
	},
	"main": "index.js"
}
`,
    },
    {
      code: `{
	"main": "index.js",
	"homepage": "https://example.com",
	"version": "1.0.0",
	"name": "order-custom",
	"repository": {
		"type": "git",
		"url": "git+https://github.com/fake/github.git"
	}
}
`,
      errors: [
        {
          column: 2,
          data: { property: 'main' },
          endColumn: 20,
          endLine: 2,
          line: 2,
          messageId: 'incorrectOrder',
        },
      ],
      filename: 'package.json',
      options: [{ order: ['version', 'name', 'repository'] }],
      output: `{
	"version": "1.0.0",
	"name": "order-custom",
	"repository": {
		"type": "git",
		"url": "git+https://github.com/fake/github.git"
	},
	"homepage": "https://example.com",
	"main": "index.js"
}
`,
    },
    {
      code: `{
	"b": "workspace-config",
	"cpu": ["x64"],
	"a": "custom",
	"name": "sort-non-standard",
	"version": "1.0.0"
}
`,
      errors: [
        {
          column: 2,
          data: { property: 'b' },
          endColumn: 25,
          endLine: 2,
          line: 2,
          messageId: 'incorrectOrder',
        },
      ],
      filename: 'package.json',
      output: `{
	"name": "sort-non-standard",
	"version": "1.0.0",
	"cpu": [
		"x64"
	],
	"a": "custom",
	"b": "workspace-config"
}
`,
    },
    {
      code: `{
	"custom-z": "value",
	"name": "custom-order-with-sort",
	"custom-a": "value",
	"version": "1.0.0"
}
`,
      errors: [
        {
          column: 2,
          data: { property: 'custom-z' },
          endColumn: 21,
          endLine: 2,
          line: 2,
          messageId: 'incorrectOrder',
        },
      ],
      filename: 'package.json',
      options: [{ order: ['name', 'version'] }],
      output: `{
	"name": "custom-order-with-sort",
	"version": "1.0.0",
	"custom-a": "value",
	"custom-z": "value"
}
`,
    },
    {
      code: ['{', '	"version": "1.0.0",', '	"name": "foo"', '}'].join('\r\n'),
      errors: [
        {
          column: 2,
          data: { property: 'version' },
          endColumn: 20,
          endLine: 2,
          line: 2,
          messageId: 'incorrectOrder',
        },
      ],
      filename: 'package.json',
      options: [{ order: ['name', 'version'] }],
      output: ['{', '	"name": "foo",', '	"version": "1.0.0"', '}'].join('\r\n'),
    },
    // An alias is placed right after its canonical property
    {
      code: `{
	"name": "foo",
	"main": "index.js",
	"licence": "MIT"
}
`,
      errors: [
        {
          column: 2,
          data: { property: 'main' },
          endColumn: 20,
          endLine: 3,
          line: 3,
          messageId: 'incorrectOrder',
        },
      ],
      filename: 'package.json',
      output: `{
	"name": "foo",
	"licence": "MIT",
	"main": "index.js"
}
`,
    },
  ],
  valid: [
    // An alias is placed right after its canonical property, unless the order lists it explicitly
    `{
	"name": "foo",
	"license": "MIT",
	"licence": "MIT",
	"main": "index.js"
}`,
    {
      code: `{
	"name": "foo",
	"licence": "MIT",
	"version": "1.0.0"
}`,
      name: 'licence > custom order with license',
      options: [{ order: ['name', 'license', 'version'] }],
    },
    {
      code: `{
	"licence": "MIT",
	"name": "foo",
	"license": "MIT"
}`,
      name: 'licence > custom order with licence',
      options: [{ order: ['licence', 'name', 'license'] }],
    },
    `{
	"name": "treat-yo-self",
	"version": "1.1.1",
	"description": "Once a year.",
	"keywords": [
		"modern",
		"master"
	]
}`,
    `{
	"name": "treat-yo-self",
	"version": "0.1.0",
	"private": true,
	"description": "Once a year.",
	"keywords": [
		"modern",
		"master"
	]
}
	`,
    {
      code: `{
	"version": "1.1.1",
	"name": "treat-yo-self",
	"description": "Once a year.",
	"keywords": [
		"modern",
		"master"
	]
}
	`,
      options: [{ order: ['version', 'name'] }],
    },
    {
      code: `{
	"name": "treat-yo-self",
	"version": "1.1.1",
	"description": "Once a year.",
	"keywords": [
		"modern",
		"master"
	],
	"exports": {
		"import": "./index.js",
		"require": "./index.js"
	},
	"main": "index.js"
}
`,
      options: [{ order: 'sort-package-json' }],
    },
    {
      code: `{
    "name": "only-top-level-keys-are-ordered",
    "version": "1.0.0",
    "homepage": "https://example.com",
    "repository": {
        "url": "git+https://github.com/fake/github.git",
        "type": "git"
    },
    "main": "index.js"
}`,
    },
    {
      code: `{
	"name": "sorted-non-standard",
	"version": "1.0.0",
	"cpu": ["x64"],
	"a-custom": "value",
	"z-custom": "value"
}`,
    },
  ],
});
