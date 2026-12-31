import rules from '../../rules/valid-properties.ts';
import { ruleTester } from './ruleTester.ts';

ruleTester.run('valid-peerDependenciesMeta', rules['valid-peerDependenciesMeta'], {
  invalid: [
    {
      code: `{
	"peerDependenciesMeta": null
}
`,
      errors: [
        {
          column: 26,
          data: {
            error: 'the value is `null`, but should be an object with peer dependency metadata',
          },
          endColumn: 30,
          endLine: 2,
          line: 2,
          messageId: 'validationError',
        },
      ],
    },
    {
      code: `{
	"peerDependenciesMeta": 123
}
`,
      errors: [
        {
          column: 26,
          data: {
            error: 'the type should be `object`, not `number`',
          },
          endColumn: 29,
          endLine: 2,
          line: 2,
          messageId: 'validationError',
        },
      ],
    },
    {
      code: `{
	"peerDependenciesMeta": "./script.js"
}
`,
      errors: [
        {
          column: 26,
          data: {
            error: 'the type should be `object`, not `string`',
          },
          endColumn: 39,
          endLine: 2,
          line: 2,
          messageId: 'validationError',
        },
      ],
    },
    {
      code: `{
	"peerDependenciesMeta": []
}
`,
      errors: [
        {
          column: 26,
          data: {
            error: 'the type should be `object`, not `Array`',
          },
          endColumn: 28,
          endLine: 2,
          line: 2,
          messageId: 'validationError',
        },
      ],
    },
    {
      code: `{
	"peerDependenciesMeta": {
        "david": "bowie",
        "trent": 123,
        "the-fragile": null,
        "pink-floyd": [],
        "": {
          "optional": true
        }
    }
}
`,
      errors: [
        {
          column: 18,
          data: {
            error: 'the peer dependency metadata for `david` should be an object, not `string`',
          },
          endColumn: 25,
          endLine: 3,
          line: 3,
          messageId: 'validationError',
        },
        {
          column: 18,
          data: {
            error: 'the peer dependency metadata for `trent` should be an object, not `number`',
          },
          endColumn: 21,
          endLine: 4,
          line: 4,
          messageId: 'validationError',
        },
        {
          column: 24,
          data: {
            error: 'the peer dependency metadata for `the-fragile` should be an object, not `null`',
          },
          endColumn: 28,
          endLine: 5,
          line: 5,
          messageId: 'validationError',
        },
        {
          column: 23,
          data: {
            error: 'the peer dependency metadata for `pink-floyd` should be an object, not `Array`',
          },
          endColumn: 25,
          endLine: 6,
          line: 6,
          messageId: 'validationError',
        },
        {
          column: 13,
          data: {
            error: 'invalid package name: ``',
          },
          endColumn: 10,
          endLine: 9,
          line: 7,
          messageId: 'validationError',
        },
      ],
    },
    {
      code: `{
	"peerDependenciesMeta": {
        "david": {},
        "trent": {
          "reznor": "^1.0.0"
        },
        "the-fragile": {
          "optional": true,
          "things": "falling-apart"
        },
        "with-teeth": {
          "": true
        }
    }
}
`,
      errors: [
        {
          column: 18,
          data: {
            error:
              'the peer dependency metadata for `david` should contain the `optional` property',
          },
          endColumn: 20,
          endLine: 3,
          line: 3,
          messageId: 'validationError',
        },
        {
          column: 18,
          data: {
            error:
              'the peer dependency metadata for `trent` should contain the `optional` property',
          },
          endColumn: 10,
          endLine: 6,
          line: 4,
          messageId: 'validationError',
        },
        {
          column: 21,
          data: {
            error:
              'unexpected property `reznor`; only `optional` is allowed in peer dependency metadata',
          },
          endColumn: 29,
          endLine: 5,
          line: 5,
          messageId: 'validationError',
        },
        {
          column: 21,
          data: {
            error:
              'unexpected property `things`; only `optional` is allowed in peer dependency metadata',
          },
          endColumn: 36,
          endLine: 9,
          line: 9,
          messageId: 'validationError',
        },
        {
          column: 23,
          data: {
            error:
              'the peer dependency metadata for `with-teeth` should contain the `optional` property',
          },
          endColumn: 10,
          endLine: 13,
          line: 11,
          messageId: 'validationError',
        },
        {
          column: 15,
          data: {
            error: 'unexpected property ``; only `optional` is allowed in peer dependency metadata',
          },
          endColumn: 19,
          endLine: 12,
          line: 12,
          messageId: 'validationError',
        },
      ],
    },
  ],
  valid: [
    '{}',
    `{
  "peerDependenciesMeta": {
    "silver-mt-zion": {
      "optional": true
    }
  }
}`,
    `{ "peerDependenciesMeta": {} }`,
  ],
});
