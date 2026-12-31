import rule from '../../rules/bin-name-casing.ts';
import { ruleTester } from './ruleTester.ts';

ruleTester.run('bin-name-casing', rule, {
  invalid: [
    {
      code: `{
                "bin": {
                    "silverMtZion": "silver-mt-zion.js",
                    "NIN": "./nin.js"
                }
            }`,
      errors: [
        {
          column: 21,
          data: {
            property: 'silverMtZion',
          },
          endColumn: 35,
          endLine: 3,
          line: 3,
          messageId: 'invalidCase',
          suggestions: [
            {
              data: {
                property: 'silverMtZion',
              },
              messageId: 'convertToKebabCase',
              output: `{
                "bin": {
                    "silver-mt-zion": "silver-mt-zion.js",
                    "NIN": "./nin.js"
                }
            }`,
            },
          ],
        },
        {
          column: 21,
          data: {
            property: 'NIN',
          },
          endColumn: 26,
          endLine: 4,
          line: 4,
          messageId: 'invalidCase',
          suggestions: [
            {
              data: {
                property: 'NIN',
              },
              messageId: 'convertToKebabCase',
              output: `{
                "bin": {
                    "silverMtZion": "silver-mt-zion.js",
                    "nin": "./nin.js"
                }
            }`,
            },
          ],
        },
      ],
    },
  ],
  valid: [
    '{}',
    `{ "bin": "./silver-mt-zion.js" }`,
    `{ "bin": "silver-mt-zion.js" }`,
    `{ "bin": { "silver-mt-zion": "./silver-mt-zion.js" } }`,
    `{ "bin": { "silver-mt-zion": "silver-mt-zion.js", "nin": "./nin.js" } }`,
    `{ "bin": null }`,
    `{ "bin": ["silverMtZion"] }`,
    `{ "config": { "bin": { "silverMtZion": "./silver-mt-zion.js" } } }`,
    {
      code: `{ "bin": { "silverMtZion": "./silver-mt-zion.js" } }`,
      filename: 'not-a-package.json',
    },
  ],
});
