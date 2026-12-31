import rules from '../../rules/valid-properties.ts';
import { ruleTester } from './ruleTester.ts';

ruleTester.run('valid-bugs', rules['valid-bugs'], {
  invalid: [
    {
      code: `{
	"bugs": null
}
`,
      errors: [
        {
          column: 10,
          data: {
            error:
              'the value should be either a string URL or an object with `email` and / or `url` properties',
          },
          endColumn: 14,
          endLine: 2,
          line: 2,
          messageId: 'validationError',
        },
      ],
    },
    {
      code: `{
	"bugs": 123
}
`,
      errors: [
        {
          column: 10,
          data: {
            error:
              'the value should be either a string URL or an object with `email` and / or `url` properties',
          },
          endColumn: 13,
          endLine: 2,
          line: 2,
          messageId: 'validationError',
        },
      ],
    },
    {
      code: `{
	"bugs": []
}
`,
      errors: [
        {
          column: 10,
          data: {
            error:
              'the value should be either a string URL or an object with `email` and / or `url` properties',
          },
          endColumn: 12,
          endLine: 2,
          line: 2,
          messageId: 'validationError',
        },
      ],
    },
    {
      code: `{
	"bugs": "invalid"
}
`,
      errors: [
        {
          column: 10,
          data: {
            error: 'the value should be a URL',
          },
          endColumn: 19,
          endLine: 2,
          line: 2,
          messageId: 'validationError',
        },
      ],
    },
    {
      code: `{
	"bugs": {
      "invalid": "some@email.com"
    }
}
`,
      errors: [
        {
          column: 10,
          data: {
            error: 'the object should have at least one of these properties: email, url',
          },
          endColumn: 6,
          endLine: 4,
          line: 2,
          messageId: 'validationError',
        },
        {
          column: 18,
          data: {
            error: 'unexpected property "invalid". Only "email" and "url" are allowed',
          },
          endColumn: 34,
          endLine: 3,
          line: 3,
          messageId: 'validationError',
        },
      ],
    },
    {
      code: `{
	"bugs": {
      "email": 123,
      "url": 123
    }
}
`,
      errors: [
        {
          column: 16,
          data: {
            error: 'the value of `email` should be a string',
          },
          endColumn: 19,
          endLine: 3,
          line: 3,
          messageId: 'validationError',
        },
        {
          column: 14,
          data: {
            error: 'the value of `url` should be a string',
          },
          endColumn: 17,
          endLine: 4,
          line: 4,
          messageId: 'validationError',
        },
      ],
    },
    {
      code: `{
	"bugs": {
      "email": "invalid",
      "url": "invalid"
    }
}
`,
      errors: [
        {
          column: 16,
          data: {
            error: 'the value of `email` should be a valid email address',
          },
          endColumn: 25,
          endLine: 3,
          line: 3,
          messageId: 'validationError',
        },
        {
          column: 14,
          data: {
            error: 'the value of `url` should be a valid URL',
          },
          endColumn: 23,
          endLine: 4,
          line: 4,
          messageId: 'validationError',
        },
      ],
    },
  ],
  valid: [
    `{}`,
    `{ "bugs": "https://example.com" }`,
    `{ "bugs": { "email": "some@email.com" } }`,
    `{ "bugs": { "url": "https://example.com" } }`,
    `{ "bugs": { "email": "some@email.com", "url": "https://example.com" } }`,
  ],
});
