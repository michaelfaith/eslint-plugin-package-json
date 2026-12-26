import rule from '../../rules/no-redundant-publishConfig.ts';
import { ruleTester } from './ruleTester.ts';

ruleTester.run('no-redundant-publishConfig', rule, {
  invalid: [
    {
      code: `{
	"name": "my-package",
	"publishConfig": { "access": "public" }
}`,
      errors: [
        {
          column: 21,
          line: 3,
          messageId: 'redundantAccess',
          suggestions: [
            {
              messageId: 'removeAccess',
              output: `{
	"name": "my-package",
	"publishConfig": {  }
}`,
            },
          ],
        },
      ],
    },
    {
      code: `{
	"name": "my-package",
	"publishConfig": { "access": "restricted" }
}`,
      errors: [
        {
          column: 21,
          line: 3,
          messageId: 'redundantAccess',
          suggestions: [
            {
              messageId: 'removeAccess',
              output: `{
	"name": "my-package",
	"publishConfig": {  }
}`,
            },
          ],
        },
      ],
    },
    {
      code: `{
	"name": "my-package",
	"publishConfig": {
		"access": "public",
		"registry": "https://example.com"
	}
}`,
      errors: [
        {
          column: 3,
          line: 4,
          messageId: 'redundantAccess',
          suggestions: [
            {
              messageId: 'removeAccess',
              output: `{
	"name": "my-package",
	"publishConfig": {
\t\t
		"registry": "https://example.com"
	}
}`,
            },
          ],
        },
      ],
    },
    {
      code: `{
	"name": "test",
	"version": "1.0.0",
	"publishConfig": {
		"access": "public"
	}
}`,
      errors: [
        {
          column: 3,
          line: 5,
          messageId: 'redundantAccess',
          suggestions: [
            {
              messageId: 'removeAccess',
              output: `{
	"name": "test",
	"version": "1.0.0",
	"publishConfig": {
\t\t
	}
}`,
            },
          ],
        },
      ],
    },
    {
      code: `{
	"name": "my-package",
	"publishConfig": { "access": { "level": "public" } }
}`,
      errors: [
        {
          column: 21,
          line: 3,
          messageId: 'redundantAccess',
          suggestions: [
            {
              messageId: 'removeAccess',
              output: `{
	"name": "my-package",
	"publishConfig": {  }
}`,
            },
          ],
        },
      ],
    },
  ],
  valid: [
    `{
	"name": "@myorg/my-package",
	"publishConfig": { "access": "public" }
}`,
    `{
	"name": "@myorg/my-package",
	"publishConfig": { "access": "restricted" }
}`,
    `{
	"name": "my-package"
}`,
    `{
	"name": "my-package",
	"publishConfig": {
		"registry": "https://example.com"
	}
}`,
    `{
	"publishConfig": { "access": "public" }
}`,
    `{
	"name": "@myorg/my-package",
	"publishConfig": {
		"access": "public",
		"registry": "https://example.com"
	}
}`,
    `{
	"name": "my-package",
	"publishConfig": "invalid"
}`,
    `{
	"name": "@org/scope/package",
	"publishConfig": { "access": "restricted" }
}`,
    `{
	"name": 123,
	"publishConfig": { "access": "public" }
}`,
    `{
	"config": {
		"name": "my-package",
		"publishConfig": { "access": "public" }
	}
}`,
    `{
	"name": "my-package",
	"publishConfig": { "nested": { "access": "public" } }
}`,
    `{ "name": "my-package", "publishConfig": [] }`,
    `{ "name": "my-package", "publishConfig": null }`,
    `{ "name": "", "publishConfig": { "access": "public" } }`,
    {
      code: `{
	"name": "my-package",
	"publishConfig": { "access": "public" }
}`,
      filename: 'not-package.json',
    },
  ],
});
