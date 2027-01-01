import rule from '../../rules/scripts-name-casing.ts';
import { ruleTester } from './ruleTester.ts';

ruleTester.run('scripts-name-casing', rule, {
  invalid: [
    {
      code: `{
  "scripts": {
    "silverMtZion": "silver-mt-zion.js",
    "NIN": "./nin.js",
    ".GodspeedYouBlackEmperor": "./gybe.js",
    ".alt.j": "./alt-j.js"
  }
}`,
      errors: [
        {
          column: 5,
          data: {
            property: 'silverMtZion',
          },
          endColumn: 19,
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
  "scripts": {
    "silver-mt-zion": "silver-mt-zion.js",
    "NIN": "./nin.js",
    ".GodspeedYouBlackEmperor": "./gybe.js",
    ".alt.j": "./alt-j.js"
  }
}`,
            },
          ],
        },
        {
          column: 5,
          data: {
            property: 'NIN',
          },
          endColumn: 10,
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
  "scripts": {
    "silverMtZion": "silver-mt-zion.js",
    "nin": "./nin.js",
    ".GodspeedYouBlackEmperor": "./gybe.js",
    ".alt.j": "./alt-j.js"
  }
}`,
            },
          ],
        },
        {
          column: 5,
          data: {
            property: '.GodspeedYouBlackEmperor',
          },
          endColumn: 31,
          endLine: 5,
          line: 5,
          messageId: 'invalidCase',
          suggestions: [
            {
              data: {
                property: '.GodspeedYouBlackEmperor',
              },
              messageId: 'convertToKebabCase',
              output: `{
  "scripts": {
    "silverMtZion": "silver-mt-zion.js",
    "NIN": "./nin.js",
    ".godspeed-you-black-emperor": "./gybe.js",
    ".alt.j": "./alt-j.js"
  }
}`,
            },
          ],
        },
        {
          column: 5,
          data: {
            property: '.alt.j',
          },
          endColumn: 13,
          endLine: 6,
          line: 6,
          messageId: 'invalidCase',
          suggestions: [
            {
              data: {
                property: '.alt.j',
              },
              messageId: 'convertToKebabCase',
              output: `{
  "scripts": {
    "silverMtZion": "silver-mt-zion.js",
    "NIN": "./nin.js",
    ".GodspeedYouBlackEmperor": "./gybe.js",
    ".alt-j": "./alt-j.js"
  }
}`,
            },
          ],
        },
      ],
    },
    {
      code: `{ "scripts": { "SilverMtZion": "silver-mt-zion.js", "~NIN": "./nin.js", "build:fooBar": "./build.js" } }`,
      errors: [
        {
          column: 73,
          data: {
            property: 'build:fooBar',
          },
          endColumn: 87,
          endLine: 1,
          line: 1,
          messageId: 'invalidCase',
          suggestions: [
            {
              data: {
                property: 'build:fooBar',
              },
              messageId: 'convertToKebabCase',
              output: `{ "scripts": { "SilverMtZion": "silver-mt-zion.js", "~NIN": "./nin.js", "build:foo-bar": "./build.js" } }`,
            },
          ],
        },
      ],
      options: [
        {
          ignoreNames: ['SilverMtZion'],
          ignorePatterns: ['^~.*'],
        },
      ],
    },
  ],
  valid: [
    '{}',
    `{ "scripts": "./silver-mt-zion.js" }`,
    `{ "scripts": "silver-mt-zion.js" }`,
    `{ "scripts": { "silver-mt-zion": "./silver-mt-zion.js" } }`,
    `{ "scripts": { "silver-mt-zion": "silver-mt-zion.js", "nin": "./nin.js" } }`,
    `{ "scripts": { "silver-mt-zion": "silver-mt-zion.js", "godspeed-you:black-emperor": "./gybe.js", "n:i:n": "./nin.js" } }`,
    `{ "scripts": { "prepublishOnly": "npm run build" } }`,
    `{ "scripts": { "pnpm:devPreinstall": "node preinstall.mjs" } }`,
    `{ "scripts": { ".silver-mt-zion": "silver-mt-zion.js", "nin": "./nin.js" } }`,
    {
      code: `{ "scripts": { "SilverMtZion": "silver-mt-zion.js", "nin": "./nin.js" } }`,
      options: [
        {
          ignoreNames: ['SilverMtZion'],
        },
      ],
    },
    {
      code: `{ "scripts": { "~silver-mt-zion": "silver-mt-zion.js", "nin": "./nin.js" } }`,
      options: [
        {
          ignorePatterns: ['^~.*'],
        },
      ],
    },
    `{ "scripts": null }`,
    `{ "scripts": ["silverMtZion"] }`,
    `{ "config": { "scripts": { "silverMtZion": "./silver-mt-zion.js" } } }`,
    {
      code: `{ "scripts": { "silverMtZion": "./silver-mt-zion.js" } }`,
      filename: 'not-a-package.json',
    },
  ],
});
