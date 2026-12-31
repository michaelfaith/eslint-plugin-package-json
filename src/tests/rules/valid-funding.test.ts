import rules from '../../rules/valid-properties.ts';
import { ruleTester } from './ruleTester.ts';

ruleTester.run('valid-funding', rules['valid-funding'], {
  invalid: [
    {
      code: `{
	"funding": null
}
`,
      errors: [
        {
          column: 13,
          data: {
            error:
              'the value should be an object with `type` and `url`, a string, or an Array of the two',
          },
          endColumn: 17,
          endLine: 2,
          line: 2,
          messageId: 'validationError',
        },
      ],
    },
    {
      code: `{
	"funding": 123
}
`,
      errors: [
        {
          column: 13,
          data: {
            error:
              'the value should be an object with `type` and `url`, a string, or an Array of the two',
          },
          endColumn: 16,
          endLine: 2,
          line: 2,
          messageId: 'validationError',
        },
      ],
    },
    {
      code: `{
	"funding": "./script.js"
}
`,
      errors: [
        {
          column: 13,
          data: {
            error: 'the value should be a valid URL',
          },
          endColumn: 26,
          endLine: 2,
          line: 2,
          messageId: 'validationError',
        },
      ],
    },
    {
      code: `{
	"funding": ""
}
`,
      errors: [
        {
          column: 13,
          data: {
            error: 'the value is empty, but should be a URL',
          },
          endColumn: 15,
          endLine: 2,
          line: 2,
          messageId: 'validationError',
        },
      ],
    },
    {
      code: `{
	"funding": {}
}
`,
      errors: [
        {
          column: 13,
          data: {
            error: 'missing required property `type` in funding object',
          },
          endColumn: 15,
          endLine: 2,
          line: 2,
          messageId: 'validationError',
        },
        {
          column: 13,
          data: {
            error: 'missing required property `url` in funding object',
          },
          endColumn: 15,
          endLine: 2,
          line: 2,
          messageId: 'validationError',
        },
      ],
    },
    {
      code: `{
	"funding": [
      "string",
      true,
      123,
      {},
      []
    ]
}
`,
      errors: [
        {
          column: 7,
          data: {
            error: 'the value should be a valid URL',
          },
          endColumn: 15,
          endLine: 3,
          line: 3,
          messageId: 'validationError',
        },
        {
          column: 7,
          data: {
            error: 'the value should be an object with `type` and `url` or a string URL',
          },
          endColumn: 11,
          endLine: 4,
          line: 4,
          messageId: 'validationError',
        },
        {
          column: 7,
          data: {
            error: 'the value should be an object with `type` and `url` or a string URL',
          },
          endColumn: 10,
          endLine: 5,
          line: 5,
          messageId: 'validationError',
        },
        {
          column: 7,
          data: {
            error: 'missing required property `type` in funding object',
          },
          endColumn: 9,
          endLine: 6,
          line: 6,
          messageId: 'validationError',
        },
        {
          column: 7,
          data: {
            error: 'missing required property `url` in funding object',
          },
          endColumn: 9,
          endLine: 6,
          line: 6,
          messageId: 'validationError',
        },
        {
          column: 7,
          data: {
            error: 'the value should be an object with `type` and `url` or a string URL',
          },
          endColumn: 9,
          endLine: 7,
          line: 7,
          messageId: 'validationError',
        },
      ],
    },
    {
      code: `{
    "funding": [
      {
        "email": "some@mail.com",
		"type": "patreon",
		"url": ""
      },
      "invalid",
      {
        "type": "",
		"url": "invalid-url"
      }
    ]
}
`,
      errors: [
        {
          column: 18,
          data: {
            error:
              'unexpected property `email`; only `type` and `url` are allowed in a funding object',
          },
          endColumn: 33,
          endLine: 4,
          line: 4,
          messageId: 'validationError',
        },
        {
          column: 10,
          data: {
            error: 'the `url` property should not be empty',
          },
          endColumn: 12,
          endLine: 6,
          line: 6,
          messageId: 'validationError',
        },
        {
          column: 7,
          data: {
            error: 'the value should be a valid URL',
          },
          endColumn: 16,
          endLine: 8,
          line: 8,
          messageId: 'validationError',
        },
        {
          column: 17,
          data: {
            error: 'the `type` property should not be empty',
          },
          endColumn: 19,
          endLine: 10,
          line: 10,
          messageId: 'validationError',
        },
        {
          column: 10,
          data: {
            error: 'the `url` property should be a valid URL',
          },
          endColumn: 23,
          endLine: 11,
          line: 11,
          messageId: 'validationError',
        },
      ],
    },
  ],
  valid: [
    '{}',
    `{ "funding": [] }`,
    `{ "funding": [
           {
                "type": "patreon",
                "url": "https://patreon.com/treznor"
            }
        ] }`,
    `{ "funding": [
           "https://patreon.com/treznor"
        ] }`,
    `{ "funding": [
           {
                "type": "patreon",
                "url": "https://patreon.com/treznor"
            },
            "https://patreon.com/treznor"
        ] }`,
    `{ "funding": "https://patreon.com/treznor" }`,
  ],
});
