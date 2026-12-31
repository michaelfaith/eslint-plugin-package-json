import rules from '../../rules/valid-properties.ts';
import { ruleTester } from './ruleTester.ts';

ruleTester.run('valid-contributors', rules['valid-contributors'], {
  invalid: [
    {
      code: `{
	"contributors": null
}
`,
      errors: [
        {
          column: 18,
          data: {
            error:
              'the type should be an `Array` of objects with at least a `name` property, and optionally `email` and `url`',
          },
          endColumn: 22,
          endLine: 2,
          line: 2,
          messageId: 'validationError',
        },
      ],
    },
    {
      code: `{
	"contributors": 123
}
`,
      errors: [
        {
          column: 18,
          data: {
            error:
              'the type should be an `Array` of objects with at least a `name` property, and optionally `email` and `url`',
          },
          endColumn: 21,
          endLine: 2,
          line: 2,
          messageId: 'validationError',
        },
      ],
    },
    {
      code: `{
	"contributors": "./script.js"
}
`,
      errors: [
        {
          column: 18,
          data: {
            error:
              'the type should be an `Array` of objects with at least a `name` property, and optionally `email` and `url`',
          },
          endColumn: 31,
          endLine: 2,
          line: 2,
          messageId: 'validationError',
        },
      ],
    },
    {
      code: `{
	"contributors": {}
}
`,
      errors: [
        {
          column: 18,
          data: {
            error:
              'the type should be an `Array` of objects with at least a `name` property, and optionally `email` and `url`',
          },
          endColumn: 20,
          endLine: 2,
          line: 2,
          messageId: 'validationError',
        },
      ],
    },
    {
      code: `{
	"contributors": [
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
            error: 'item 0 is invalid; it should be a person object with at least a `name`',
          },
          endColumn: 15,
          endLine: 3,
          line: 3,
          messageId: 'validationError',
        },
        {
          column: 7,
          data: {
            error: 'item 1 is invalid; it should be a person object with at least a `name`',
          },
          endColumn: 11,
          endLine: 4,
          line: 4,
          messageId: 'validationError',
        },
        {
          column: 7,
          data: {
            error: 'item 2 is invalid; it should be a person object with at least a `name`',
          },
          endColumn: 10,
          endLine: 5,
          line: 5,
          messageId: 'validationError',
        },
        {
          column: 7,
          data: {
            error: 'item 3 is invalid; it should be a person object with at least a `name`',
          },
          endColumn: 9,
          endLine: 6,
          line: 6,
          messageId: 'validationError',
        },
        {
          column: 7,
          data: {
            error: 'item 4 is invalid; it should be a person object with at least a `name`',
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
    "contributors": [
      {
        "name": "",
        "email": "barney",
        "url": "rubble"
      },
      {
        "name": "fred",
        "email": "flintstone",
        "web": ".com"
      }
    ]
}
`,
      errors: [
        {
          column: 17,
          data: {
            error: 'name should not be empty',
          },
          endColumn: 19,
          endLine: 4,
          line: 4,
          messageId: 'validationError',
        },
        {
          column: 18,
          data: {
            error: 'email is not valid: barney',
          },
          endColumn: 26,
          endLine: 5,
          line: 5,
          messageId: 'validationError',
        },
        {
          column: 16,
          data: {
            error: 'url is not valid: rubble',
          },
          endColumn: 24,
          endLine: 6,
          line: 6,
          messageId: 'validationError',
        },
        {
          column: 18,
          data: {
            error: 'email is not valid: flintstone',
          },
          endColumn: 30,
          endLine: 10,
          line: 10,
          messageId: 'validationError',
        },
        {
          column: 16,
          data: {
            error: 'url is not valid: .com',
          },
          endColumn: 22,
          endLine: 11,
          line: 11,
          messageId: 'validationError',
        },
      ],
    },
    {
      code: `{
  "contributors": [{ "name": "Jessica Moss" }, { "name": "" }]
}`,
      errors: [
        {
          column: 58,
          data: { error: 'name should not be empty' },
          endColumn: 60,
          endLine: 2,
          line: 2,
          messageId: 'validationError',
        },
      ],
      name: 'object properties inside of array items',
    },
  ],
  valid: [
    '{}',
    `{ "contributors": [] }`,
    `{ "contributors": [
           {
             "name": "Fred Flintston",
             "email": "f@flintstone.com",
             "web": "https://flintstone.com"
           }
        ] }`,
  ],
});
