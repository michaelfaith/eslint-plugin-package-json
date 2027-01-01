import { beforeEach, describe, vi } from 'vitest';

import rule from '../../rules/valid-author.ts';
import { getGitAuthor } from '../../utils/git/index.ts';
import { ruleTester } from './ruleTester.ts';

vi.mock('../../utils/git/index.ts', () => ({
  getGitAuthor: vi.fn(),
}));

describe('valid-author', () => {
  describe('with git author returned', () => {
    beforeEach(() => {
      vi.mocked(getGitAuthor).mockReturnValue({
        name: 'michael faith',
        email: 'mfaith@github.com',
      });
    });

    ruleTester.run('valid-author', rule, {
      invalid: [
        {
          code: `{
  "author": null
}`,
          errors: [
            {
              column: 13,
              data: {
                error:
                  'the type should be a `string` or an `object` with at least a `name` property',
              },
              endColumn: 17,
              endLine: 2,
              line: 2,
              messageId: 'validationError',
            },
          ],
          filename: 'package.json',
          output: `{
  "author": {
    "name": "michael faith",
    "email": "mfaith@github.com"
  }
}`,
        },
        {
          code: `{
  "author": 123
}`,
          errors: [
            {
              column: 13,
              data: {
                error:
                  'the type should be a `string` or an `object` with at least a `name` property',
              },
              endColumn: 16,
              endLine: 2,
              line: 2,
              messageId: 'validationError',
            },
          ],
          filename: 'package.json',
          output: `{
  "author": {
    "name": "michael faith",
    "email": "mfaith@github.com"
  }
}`,
        },
        {
          code: `{
  "author": true
}`,
          errors: [
            {
              column: 13,
              data: {
                error:
                  'the type should be a `string` or an `object` with at least a `name` property',
              },
              endColumn: 17,
              endLine: 2,
              line: 2,
              messageId: 'validationError',
            },
          ],
          filename: 'package.json',
          output: `{
  "author": {
    "name": "michael faith",
    "email": "mfaith@github.com"
  }
}`,
        },
        {
          code: `{
  "author": []
}`,
          errors: [
            {
              column: 13,
              data: {
                error:
                  'the type should be a `string` or an `object` with at least a `name` property',
              },
              endColumn: 15,
              endLine: 2,
              line: 2,
              messageId: 'validationError',
            },
          ],
          filename: 'package.json',
          output: `{
  "author": {
    "name": "michael faith",
    "email": "mfaith@github.com"
  }
}`,
        },
        {
          code: `{
  "author": ""
}`,
          errors: [
            {
              column: 13,
              data: {
                error: 'person should have a name',
              },
              endColumn: 15,
              endLine: 2,
              line: 2,
              messageId: 'validationError',
            },
          ],
          filename: 'package.json',
          output: `{
  "author": {
    "name": "michael faith",
    "email": "mfaith@github.com"
  }
}`,
        },
        {
          code: `{
  "author": "   "
}`,
          errors: [
            {
              column: 13,
              data: {
                error: 'person should have a name',
              },
              endColumn: 18,
              endLine: 2,
              line: 2,
              messageId: 'validationError',
            },
          ],
          filename: 'package.json',
          output: `{
  "author": {
    "name": "michael faith",
    "email": "mfaith@github.com"
  }
}`,
        },
        {
          code: `{
  "author": "John <invalid>"
}`,
          errors: [
            {
              column: 13,
              data: {
                error: 'email is not valid: invalid',
              },
              endColumn: 29,
              endLine: 2,
              line: 2,
              messageId: 'validationError',
            },
          ],
          filename: 'package.json',
          output: `{
  "author": {
    "name": "michael faith",
    "email": "mfaith@github.com"
  }
}`,
        },
        {
          code: `{
  "author": "John (not-url)"
}`,
          errors: [
            {
              column: 13,
              data: {
                error: 'url is not valid: not-url',
              },
              endColumn: 29,
              endLine: 2,
              line: 2,
              messageId: 'validationError',
            },
          ],
          filename: 'package.json',
          output: `{
  "author": {
    "name": "michael faith",
    "email": "mfaith@github.com"
  }
}`,
        },
        {
          code: `{
  "author": "<john@example.com>"
}`,
          errors: [
            {
              column: 13,
              data: {
                error: 'person should have a name',
              },
              endColumn: 33,
              endLine: 2,
              line: 2,
              messageId: 'validationError',
            },
          ],
          filename: 'package.json',
          output: `{
  "author": {
    "name": "michael faith",
    "email": "mfaith@github.com"
  }
}`,
        },
        {
          code: `{
  "author": {}
}`,
          errors: [
            {
              column: 13,
              data: {
                error:
                  'the type should be a `string` or an `object` with at least a `name` property',
              },
              endColumn: 15,
              endLine: 2,
              line: 2,
              messageId: 'validationError',
            },
          ],
          filename: 'package.json',
          output: `{
  "author": {
    "name": "michael faith"
  }
}`,
        },
        {
          code: `{
  "author": {
    "email": "john@example.com"
  }
}`,
          errors: [
            {
              column: 13,
              data: {
                error:
                  'the type should be a `string` or an `object` with at least a `name` property',
              },
              endColumn: 4,
              endLine: 4,
              line: 2,
              messageId: 'validationError',
            },
          ],
          filename: 'package.json',
          output: `{
  "author": {
    "name": "michael faith",
    "email": "john@example.com"
  }
}`,
        },
        {
          code: `{
  "author": {
    "name": ""
  }
}`,
          errors: [
            {
              column: 13,
              data: {
                error: 'name should not be empty',
              },
              endColumn: 15,
              endLine: 3,
              line: 3,
              messageId: 'validationError',
            },
          ],
          filename: 'package.json',
          output: `{
  "author": {
    "name": "michael faith"
  }
}`,
        },
        {
          code: `{
  "author": {
    "name": "    "
  }
}`,
          errors: [
            {
              column: 13,
              data: {
                error: 'name should not be empty',
              },
              endColumn: 19,
              endLine: 3,
              line: 3,
              messageId: 'validationError',
            },
          ],
          filename: 'package.json',
          output: `{
  "author": {
    "name": "michael faith"
  }
}`,
        },
        {
          code: `{
  "author": {
    "name": "John",
    "email": "invalid"
  }
}`,
          errors: [
            {
              column: 14,
              data: {
                error: 'email is not valid: invalid',
              },
              endColumn: 23,
              endLine: 4,
              line: 4,
              messageId: 'validationError',
            },
          ],
          filename: 'package.json',
          output: `{
  "author": {
    "name": "John",
    "email": "mfaith@github.com"
  }
}`,
        },
        {
          code: `{
  "author": {
    "name": "John",
    "url": "invalid"
  }
}`,
          errors: [
            {
              column: 12,
              data: {
                error: 'url is not valid: invalid',
              },
              endColumn: 21,
              endLine: 4,
              line: 4,
              messageId: 'validationError',
            },
          ],
          filename: 'package.json',
        },
        {
          code: `{
  "author": "John <invalid-email> (invalid-url)"
}`,
          errors: [
            {
              column: 13,
              data: {
                error: 'email is not valid: invalid-email',
              },
              endColumn: 49,
              endLine: 2,
              line: 2,
              messageId: 'validationError',
            },
            {
              column: 13,
              data: {
                error: 'url is not valid: invalid-url',
              },
              endColumn: 49,
              endLine: 2,
              line: 2,
              messageId: 'validationError',
            },
          ],
          filename: 'package.json',
          output: `{
  "author": {
    "name": "michael faith",
    "email": "mfaith@github.com"
  }
}`,
        },
        {
          code: `{
  "author": {
    "name": "John",
    "email": 123
  }
}`,
          errors: [
            {
              column: 14,
              data: {
                error: 'email is not valid: 123',
              },
              endColumn: 17,
              endLine: 4,
              line: 4,
              messageId: 'validationError',
            },
          ],
          filename: 'package.json',
          output: `{
  "author": {
    "name": "John",
    "email": "mfaith@github.com"
  }
}`,
        },
        {
          code: `{
  "author": {
    "name": "",
    "email": "invalid",
    "url": "invalid"
  }
}`,
          errors: [
            {
              column: 13,
              data: {
                error: 'name should not be empty',
              },
              endColumn: 15,
              endLine: 3,
              line: 3,
              messageId: 'validationError',
            },
            {
              column: 14,
              data: {
                error: 'email is not valid: invalid',
              },
              endColumn: 23,
              endLine: 4,
              line: 4,
              messageId: 'validationError',
            },
            {
              column: 12,
              data: {
                error: 'url is not valid: invalid',
              },
              endColumn: 21,
              endLine: 5,
              line: 5,
              messageId: 'validationError',
            },
          ],
          filename: 'package.json',
          output: `{
  "author": {
    "name": "michael faith",
    "email": "mfaith@github.com",
    "url": "invalid"
  }
}`,
        },
        {
          code: `{
  "author": {
    "name": "John",
    "email": "invalid",
    "1": "x"
  }
}`,
          errors: [
            {
              column: 14,
              data: {
                error: 'email is not valid: invalid',
              },
              endColumn: 23,
              endLine: 4,
              line: 4,
              messageId: 'validationError',
            },
          ],
          filename: 'package.json',
          name: 'integer-like key after another key',
          output: `{
  "author": {
    "name": "John",
    "email": "mfaith@github.com",
    "1": "x"
  }
}`,
        },
        {
          code: `{
  "author": {
    "name": "John",
    "name": "Jane",
    "email": "invalid-1",
    "email": "invalid-2"
  }
}`,
          errors: [
            {
              column: 14,
              data: {
                error: 'email is not valid: invalid-2',
              },
              endColumn: 25,
              endLine: 6,
              line: 6,
              messageId: 'validationError',
            },
          ],
          filename: 'package.json',
          name: 'duplicate keys, where the last value is the one that is validated',
          output: `{
  "author": {
    "name": "John",
    "name": "Jane",
    "email": "invalid-1",
    "email": "mfaith@github.com"
  }
}`,
        },
      ],

      valid: [
        {
          code: `{}`,
          filename: 'package.json',
        },
        {
          code: `{ "author": "John Doe" }`,
          filename: 'package.json',
        },
        {
          code: `{ "author": "John <john@example.com>" }`,
          filename: 'package.json',
        },
        {
          code: `{ "author": "John (https://example.com)" }`,
          filename: 'package.json',
        },
        {
          code: `{ "author": "John <john@example.com> (https://example.com)" }`,
          filename: 'package.json',
        },
        {
          code: `{ "author": { "name": "John" } }`,
          filename: 'package.json',
        },
        {
          code: `{ "author": { "name": "John", "email": "john@example.com" } }`,
          filename: 'package.json',
        },
        {
          code: `{ "author": { "name": "John", "url": "https://example.com" } }`,
          filename: 'package.json',
        },
        {
          code: `{ "author": { "name": "John", "email": "john@example.com", "url": "https://example.com" } }`,
          filename: 'package.json',
        },
        {
          code: `{ "config": { "author": null } }`,
          filename: 'package.json',
        },
        {
          code: `[{ "author": null }]`,
          filename: 'package.json',
        },
        {
          code: `{ "author": null }`,
          filename: 'not-a-package.json',
        },
      ],
    });
  });

  describe('with git author returned without an email', () => {
    beforeEach(() => {
      vi.mocked(getGitAuthor).mockReturnValue({
        name: 'michael faith',
      });
    });

    ruleTester.run('valid-author', rule, {
      invalid: [
        {
          code: `{
  "author": null
}`,
          errors: [
            {
              column: 13,
              data: {
                error:
                  'the type should be a `string` or an `object` with at least a `name` property',
              },
              endColumn: 17,
              endLine: 2,
              line: 2,
              messageId: 'validationError',
            },
          ],
          filename: 'package.json',
          output: `{
  "author": {
    "name": "michael faith"
  }
}`,
        },
        {
          code: `{
  "author": {
    "name": "John",
    "email": "invalid"
  }
}`,
          errors: [
            {
              column: 14,
              data: {
                error: 'email is not valid: invalid',
              },
              endColumn: 23,
              endLine: 4,
              line: 4,
              messageId: 'validationError',
            },
          ],
          filename: 'package.json',
        },
      ],

      valid: [],
    });
  });

  describe('without git author returned', () => {
    beforeEach(() => {
      vi.mocked(getGitAuthor).mockReturnValue(undefined);
    });

    ruleTester.run('valid-author', rule, {
      invalid: [
        {
          code: `{
  "author": null
}`,
          errors: [
            {
              column: 13,
              data: {
                error:
                  'the type should be a `string` or an `object` with at least a `name` property',
              },
              endColumn: 17,
              endLine: 2,
              line: 2,
              messageId: 'validationError',
            },
          ],
          filename: 'package.json',
        },
        {
          code: `{
  "author": 123
}`,
          errors: [
            {
              column: 13,
              data: {
                error:
                  'the type should be a `string` or an `object` with at least a `name` property',
              },
              endColumn: 16,
              endLine: 2,
              line: 2,
              messageId: 'validationError',
            },
          ],
          filename: 'package.json',
        },
        {
          code: `{
  "author": true
}`,
          errors: [
            {
              column: 13,
              data: {
                error:
                  'the type should be a `string` or an `object` with at least a `name` property',
              },
              endColumn: 17,
              endLine: 2,
              line: 2,
              messageId: 'validationError',
            },
          ],
          filename: 'package.json',
        },
        {
          code: `{
  "author": []
}`,
          errors: [
            {
              column: 13,
              data: {
                error:
                  'the type should be a `string` or an `object` with at least a `name` property',
              },
              endColumn: 15,
              endLine: 2,
              line: 2,
              messageId: 'validationError',
            },
          ],
          filename: 'package.json',
        },
        {
          code: `{
  "author": ""
}`,
          errors: [
            {
              column: 13,
              data: {
                error: 'person should have a name',
              },
              endColumn: 15,
              endLine: 2,
              line: 2,
              messageId: 'validationError',
            },
          ],
          filename: 'package.json',
        },
        {
          code: `{
  "author": "   "
}`,
          errors: [
            {
              column: 13,
              data: {
                error: 'person should have a name',
              },
              endColumn: 18,
              endLine: 2,
              line: 2,
              messageId: 'validationError',
            },
          ],
          filename: 'package.json',
        },
        {
          code: `{
  "author": "John <invalid>"
}`,
          errors: [
            {
              column: 13,
              data: {
                error: 'email is not valid: invalid',
              },
              endColumn: 29,
              endLine: 2,
              line: 2,
              messageId: 'validationError',
            },
          ],
          filename: 'package.json',
        },
        {
          code: `{
  "author": "John (not-url)"
}`,
          errors: [
            {
              column: 13,
              data: {
                error: 'url is not valid: not-url',
              },
              endColumn: 29,
              endLine: 2,
              line: 2,
              messageId: 'validationError',
            },
          ],
          filename: 'package.json',
        },
        {
          code: `{
  "author": "<john@example.com>"
}`,
          errors: [
            {
              column: 13,
              data: {
                error: 'person should have a name',
              },
              endColumn: 33,
              endLine: 2,
              line: 2,
              messageId: 'validationError',
            },
          ],
          filename: 'package.json',
        },
        {
          code: `{
  "author": {}
}`,
          errors: [
            {
              column: 13,
              data: {
                error:
                  'the type should be a `string` or an `object` with at least a `name` property',
              },
              endColumn: 15,
              endLine: 2,
              line: 2,
              messageId: 'validationError',
            },
          ],
          filename: 'package.json',
        },
        {
          code: `{
  "author": {
    "email": "john@example.com"
  }
}`,
          errors: [
            {
              column: 13,
              data: {
                error:
                  'the type should be a `string` or an `object` with at least a `name` property',
              },
              endColumn: 4,
              endLine: 4,
              line: 2,
              messageId: 'validationError',
            },
          ],
          filename: 'package.json',
        },
        {
          code: `{
  "author": {
    "name": ""
  }
}`,
          errors: [
            {
              column: 13,
              data: {
                error: 'name should not be empty',
              },
              endColumn: 15,
              endLine: 3,
              line: 3,
              messageId: 'validationError',
            },
          ],
          filename: 'package.json',
        },
        {
          code: `{
  "author": {
    "name": "    "
  }
}`,
          errors: [
            {
              column: 13,
              data: {
                error: 'name should not be empty',
              },
              endColumn: 19,
              endLine: 3,
              line: 3,
              messageId: 'validationError',
            },
          ],
          filename: 'package.json',
        },
        {
          code: `{
  "author": {
    "name": "John",
    "email": "invalid"
  }
}`,
          errors: [
            {
              column: 14,
              data: {
                error: 'email is not valid: invalid',
              },
              endColumn: 23,
              endLine: 4,
              line: 4,
              messageId: 'validationError',
            },
          ],
          filename: 'package.json',
        },
        {
          code: `{
  "author": {
    "name": "John",
    "url": "invalid"
  }
}`,
          errors: [
            {
              column: 12,
              data: {
                error: 'url is not valid: invalid',
              },
              endColumn: 21,
              endLine: 4,
              line: 4,
              messageId: 'validationError',
            },
          ],
          filename: 'package.json',
        },
        {
          code: `{
  "author": "John <invalid-email> (invalid-url)"
}`,
          errors: [
            {
              column: 13,
              data: {
                error: 'email is not valid: invalid-email',
              },
              endColumn: 49,
              endLine: 2,
              line: 2,
              messageId: 'validationError',
            },
            {
              column: 13,
              data: {
                error: 'url is not valid: invalid-url',
              },
              endColumn: 49,
              endLine: 2,
              line: 2,
              messageId: 'validationError',
            },
          ],
          filename: 'package.json',
        },
      ],

      valid: [
        {
          code: `{}`,
          filename: 'package.json',
        },
        {
          code: `{ "author": "John Doe" }`,
          filename: 'package.json',
        },
        {
          code: `{ "author": "John <john@example.com>" }`,
          filename: 'package.json',
        },
        {
          code: `{ "author": "John (https://example.com)" }`,
          filename: 'package.json',
        },
        {
          code: `{ "author": "John <john@example.com> (https://example.com)" }`,
          filename: 'package.json',
        },
        {
          code: `{ "author": { "name": "John" } }`,
          filename: 'package.json',
        },
        {
          code: `{ "author": { "name": "John", "email": "john@example.com" } }`,
          filename: 'package.json',
        },
        {
          code: `{ "author": { "name": "John", "url": "https://example.com" } }`,
          filename: 'package.json',
        },
        {
          code: `{ "author": { "name": "John", "email": "john@example.com", "url": "https://example.com" } }`,
          filename: 'package.json',
        },
        {
          code: `{ "author": null }`,
          filename: 'not-a-package.json',
        },
      ],
    });
  });
});
