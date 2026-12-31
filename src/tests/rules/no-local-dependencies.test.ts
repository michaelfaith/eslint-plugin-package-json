import rule from '../../rules/no-local-dependencies.ts';
import { legacyRuleTester } from './ruleTester.ts';

legacyRuleTester.run('no-local-dependencies', rule, {
  invalid: [
    {
      code: `{
  "dependencies": {
    "abc": "file:../file-dependency",
    "def": "./relative-file-dependency",
    "ghi": ".\\\\relative-windows-file-dependency",
    "jkl": "..\\\\relative-parent-windows-file-dependency",
    "mno": "../relative-parent-file-dependency",
    "pqr": "link:../linked-file-dependency"
  }
}`,
      errors: [
        {
          column: 12,
          data: {
            name: 'file:../file-dependency',
          },
          endColumn: 37,
          endLine: 3,
          line: 3,
          messageId: 'localDependencyFound',
        },
        {
          column: 12,
          data: {
            name: './relative-file-dependency',
          },
          endColumn: 40,
          endLine: 4,
          line: 4,
          messageId: 'localDependencyFound',
        },
        {
          column: 12,
          data: {
            name: '.\\relative-windows-file-dependency',
          },
          endColumn: 49,
          endLine: 5,
          line: 5,
          messageId: 'localDependencyFound',
        },
        {
          column: 12,
          data: {
            name: '..\\relative-parent-windows-file-dependency',
          },
          endColumn: 57,
          endLine: 6,
          line: 6,
          messageId: 'localDependencyFound',
        },
        {
          column: 12,
          data: {
            name: '../relative-parent-file-dependency',
          },
          endColumn: 48,
          endLine: 7,
          line: 7,
          messageId: 'localDependencyFound',
        },
        {
          column: 12,
          data: {
            name: 'link:../linked-file-dependency',
          },
          endColumn: 44,
          endLine: 8,
          line: 8,
          messageId: 'localDependencyFound',
        },
      ],
      filename: 'package.json',
    },
    {
      code: `{
  "private": true,
  "dependencies": {
    "abc": "../abc"
  }
}`,
      errors: [
        {
          column: 12,
          data: {
            name: '../abc',
          },
          endColumn: 20,
          endLine: 4,
          line: 4,
          messageId: 'localDependencyFound',
        },
      ],
      options: [{ ignorePrivate: false }],
    },
    {
      code: `{
  "private": false,
  "dependencies": {
    "abc": "../abc"
  }
}`,
      errors: [
        {
          column: 12,
          data: {
            name: '../abc',
          },
          endColumn: 20,
          endLine: 4,
          line: 4,
          messageId: 'localDependencyFound',
        },
      ],
    },
    {
      code: `{
  "dependencies": {
    "abc": "file:abc.tgz",
    "def": "file:def.tgz"
  },
  "bundleDependencies": ["abc"]
}`,
      errors: [
        {
          column: 12,
          data: {
            name: 'file:def.tgz',
          },
          endColumn: 26,
          endLine: 4,
          line: 4,
          messageId: 'localDependencyFound',
        },
      ],
    },
    {
      code: `{
  "dependencies": {
    "abc": "file:abc.tgz"
  },
  "bundleDependencies": false
}`,
      errors: [
        {
          column: 12,
          data: {
            name: 'file:abc.tgz',
          },
          endColumn: 26,
          endLine: 3,
          line: 3,
          messageId: 'localDependencyFound',
        },
      ],
    },
    {
      code: `{
  "dependencies": {
    "abc": "file:abc.tgz"
  },
  "bundleDependencies": 123,
  "bundledDependencies": ["abc"]
}`,
      errors: [
        {
          column: 12,
          data: {
            name: 'file:abc.tgz',
          },
          endColumn: 26,
          endLine: 3,
          line: 3,
          messageId: 'localDependencyFound',
        },
      ],
    },
    {
      code: `{
  "dependencies": {
    "abc": "file:abc.tgz",
    "def": "file:def.tgz"
  },
  "bundleDependencies": ["abc"],
  "bundledDependencies": ["def"]
}`,
      errors: [
        {
          column: 12,
          data: {
            name: 'file:def.tgz',
          },
          endColumn: 26,
          endLine: 4,
          line: 4,
          messageId: 'localDependencyFound',
        },
      ],
    },
    {
      code: `{
  "dependencies": {
    "abc": "file:abc.tgz"
  },
  "bundleDependencies": []
}`,
      errors: [
        {
          column: 12,
          data: {
            name: 'file:abc.tgz',
          },
          endColumn: 26,
          endLine: 3,
          line: 3,
          messageId: 'localDependencyFound',
        },
      ],
    },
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
		"abc": "workspace:^"
	}
}`,
    `{
	"dependencies": {
		"abc": "catalog:"
	}
}`,
    `{
	"devDependencies": {
		"abc": "file:../file-dependency"
	}
}`,
    `{
  "private": true,
	"dependencies": {
		"abc": "../abc"
	}
}`,
    `{
	"dependencies": {
		"abc": "file:abc.tgz"
	},
	"bundleDependencies": ["abc"]
}`,
    `{
	"dependencies": {
		"abc": "file:abc.tgz"
	},
	"bundledDependencies": ["abc"]
}`,
    `{
	"dependencies": {
		"abc": "file:abc.tgz"
	},
	"bundleDependencies": false,
	"bundledDependencies": ["abc"]
}`,
    `{
	"dependencies": {
		"abc": "file:abc.tgz"
	},
	"bundleDependencies": true
}`,
    `{
	"dependencies": {
		"abc": "file:../file-dependency",
		"def": "./relative-file-dependency",
		"ghi": ".\\\\relative-windows-file-dependency",
		"jkl": "..\\\\relative-parent-windows-file-dependency",
		"mno": "../relative-parent-file-dependency",
		"pqr": "link:../linked-file-dependency"
	},
	"bundleDependencies": ["abc", "def", "ghi", "jkl", "mno", "pqr"]
}`,
  ],
});
