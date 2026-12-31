import rule from '../../rules/specify-peers-locally.ts';
import { legacyRuleTester } from './ruleTester.ts';

legacyRuleTester.run('specify-peers-locally', rule, {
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
	},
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
	"peerDependencies": { 123: "invalid" }
}`,
    `{
	"devDependencies": {
		"abc": "1.2.3",
        123: "1.2.3"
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
  ],
});
