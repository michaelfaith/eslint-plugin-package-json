import rule from '../../rules/no-empty-fields.ts';
import { legacyRuleTester } from './ruleTester.ts';

legacyRuleTester.run('no-empty-fields', rule, {
  invalid: [
    {
      code: `{
\t\t"name": "test",
\t\t"workspaces": [],
\t\t"dependencies": {
\t\t\t\t"@altano/repository-tools": "^0.1.1"
\t\t}
}
`,
      errors: [
        {
          column: 3,
          data: { field: 'workspaces' },
          endColumn: 19,
          endLine: 3,
          line: 3,
          messageId: 'emptyFields',
          suggestions: [
            {
              messageId: 'remove',
              output: `{
\t\t"name": "test",
\t\t
\t\t"dependencies": {
\t\t\t\t"@altano/repository-tools": "^0.1.1"
\t\t}
}
`,
            },
          ],
        },
      ],
    },
    {
      code: `{
\t\t"name": "test",
\t\t"config": [ [], ["test"] ]
}
`,
      errors: [
        {
          column: 15,
          data: { expressionType: 'array' },
          endColumn: 17,
          endLine: 3,
          line: 3,
          messageId: 'emptyExpression',
          suggestions: [
            {
              messageId: 'remove',
              output: `{
\t\t"name": "test",
\t\t"config": [  ["test"] ]
}
`,
            },
          ],
        },
      ],
    },
    {
      code: `{
\t\t"name": "test",
\t\t"config": [ {}, ["test"], [] ]
}
`,
      errors: [
        {
          column: 15,
          data: { expressionType: 'object' },
          endColumn: 17,
          endLine: 3,
          line: 3,
          messageId: 'emptyExpression',
          suggestions: [
            {
              messageId: 'remove',
              output: `{
\t\t"name": "test",
\t\t"config": [  ["test"], [] ]
}
`,
            },
          ],
        },
        {
          column: 29,
          data: { expressionType: 'array' },
          endColumn: 31,
          endLine: 3,
          line: 3,
          messageId: 'emptyExpression',
          suggestions: [
            {
              messageId: 'remove',
              output: `{
\t\t"name": "test",
\t\t"config": [ {}, ["test"]  ]
}
`,
            },
          ],
        },
      ],
    },
    {
      code: `{
\t\t"name": "test",
\t\t"dependencies": {}
}
`,
      errors: [
        {
          column: 3,
          data: { field: 'dependencies' },
          endColumn: 21,
          endLine: 3,
          line: 3,
          messageId: 'emptyFields',
          suggestions: [
            {
              messageId: 'remove',
              output: `{
\t\t"name": "test"
\t\t
}
`,
            },
          ],
        },
      ],
    },
    {
      code: `{
\t\t"name": "test",
\t\t"files": [
\t\t\t\t"index.js"
\t\t],
\t\t"peerDependencies": {}
}
`,
      errors: [
        {
          column: 3,
          data: { field: 'peerDependencies' },
          endColumn: 25,
          endLine: 6,
          line: 6,
          messageId: 'emptyFields',
          suggestions: [
            {
              messageId: 'remove',
              output: `{
\t\t"name": "test",
\t\t"files": [
\t\t\t\t"index.js"
\t\t]
\t\t
}
`,
            },
          ],
        },
      ],
    },
    {
      code: `{
\t\t"name": "test",
\t\t"scripts": {}
}
`,
      errors: [
        {
          column: 3,
          data: { field: 'scripts' },
          endColumn: 16,
          endLine: 3,
          line: 3,
          messageId: 'emptyFields',
          suggestions: [
            {
              messageId: 'remove',
              output: `{
\t\t"name": "test"
\t\t
}
`,
            },
          ],
        },
      ],
    },
    {
      code: `{
\t\t"name": "test",
\t\t"devDependencies": {}
}
`,
      errors: [
        {
          column: 3,
          data: { field: 'devDependencies' },
          endColumn: 24,
          endLine: 3,
          line: 3,
          messageId: 'emptyFields',
          suggestions: [
            {
              messageId: 'remove',
              output: `{
\t\t"name": "test"
\t\t
}
`,
            },
          ],
        },
      ],
    },
    {
      code: `{
\t\t"name": "test",
\t\t"peerDependencyMeta": {
\t\t\t\t"@altano/repository-tools": {
\t\t\t\t\t\t"optional": true
\t\t\t\t},
\t\t\t\t"nin": {}
\t\t}
}
`,
      errors: [
        {
          column: 5,
          data: { field: 'nin' },
          endColumn: 14,
          endLine: 7,
          line: 7,
          messageId: 'emptyFields',
          suggestions: [
            {
              messageId: 'remove',
              output: `{
\t\t"name": "test",
\t\t"peerDependencyMeta": {
\t\t\t\t"@altano/repository-tools": {
\t\t\t\t\t\t"optional": true
\t\t\t\t}
\t\t\t\t
\t\t}
}
`,
            },
          ],
        },
      ],
    },
    {
      code: `{
\t\t"name": "test",
\t\t"peerDependencyMeta": {
\t\t\t\t"@altano/repository-tools": {
\t\t\t\t\t\t"optional": true
\t\t\t\t},
\t\t\t\t"nin": []
\t\t}
}
`,
      errors: [
        {
          column: 5,
          data: { field: 'nin' },
          endColumn: 14,
          endLine: 7,
          line: 7,
          messageId: 'emptyFields',
          suggestions: [
            {
              messageId: 'remove',
              output: `{
\t\t"name": "test",
\t\t"peerDependencyMeta": {
\t\t\t\t"@altano/repository-tools": {
\t\t\t\t\t\t"optional": true
\t\t\t\t}
\t\t\t\t
\t\t}
}
`,
            },
          ],
        },
      ],
    },
    {
      code: `{
\t\t"name": "test",
\t\t"workspaces": [],
\t\t"dependencies": {
\t\t\t\t"@altano/repository-tools": "^0.1.1",
\t\t\t\t"test": []
\t\t}
}
`,
      errors: [
        {
          column: 3,
          data: { field: 'workspaces' },
          endColumn: 19,
          endLine: 3,
          line: 3,
          messageId: 'emptyFields',
          suggestions: [
            {
              messageId: 'remove',
              output: `{
\t\t"name": "test",
\t\t
\t\t"dependencies": {
\t\t\t\t"@altano/repository-tools": "^0.1.1",
\t\t\t\t"test": []
\t\t}
}
`,
            },
          ],
        },
        {
          column: 5,
          data: { field: 'test' },
          endColumn: 15,
          endLine: 6,
          line: 6,
          messageId: 'emptyFields',
          suggestions: [
            {
              messageId: 'remove',
              output: `{
\t\t"name": "test",
\t\t"workspaces": [],
\t\t"dependencies": {
\t\t\t\t"@altano/repository-tools": "^0.1.1"
\t\t\t\t
\t\t}
}
`,
            },
          ],
        },
      ],
    },
    {
      code: `{
\t\t"name": "test",
\t\t"workspaces": [],
\t\t"browserslist": [],
\t\t"files": [],
\t\t"scripts": {}
}
`,
      errors: [
        {
          column: 3,
          data: { field: 'workspaces' },
          endColumn: 19,
          endLine: 3,
          line: 3,
          messageId: 'emptyFields',
          suggestions: [
            {
              messageId: 'remove',
              output: `{
\t\t"name": "test",
\t\t
\t\t"browserslist": [],
\t\t"files": [],
\t\t"scripts": {}
}
`,
            },
          ],
        },
        {
          column: 3,
          data: { field: 'files' },
          endColumn: 14,
          endLine: 5,
          line: 5,
          messageId: 'emptyFields',
          suggestions: [
            {
              messageId: 'remove',
              output: `{
\t\t"name": "test",
\t\t"workspaces": [],
\t\t"browserslist": [],
\t\t
\t\t"scripts": {}
}
`,
            },
          ],
        },
        {
          column: 3,
          data: { field: 'scripts' },
          endColumn: 16,
          endLine: 6,
          line: 6,
          messageId: 'emptyFields',
          suggestions: [
            {
              messageId: 'remove',
              output: `{
\t\t"name": "test",
\t\t"workspaces": [],
\t\t"browserslist": [],
\t\t"files": []
\t\t
}
`,
            },
          ],
        },
      ],
      options: [
        {
          ignoreProperties: ['browserslist'],
        },
      ],
    },
    {
      code: `{
\t\t"name": "test",
\t\t"browserslist": {
\t\t\t"development": [],
\t\t\t"production": [ "last 1 version", "> 1%", "not dead" ]
\t\t}
}
`,
      errors: [
        {
          column: 4,
          data: { field: 'development' },
          endColumn: 21,
          endLine: 4,
          line: 4,
          messageId: 'emptyFields',
          suggestions: [
            {
              messageId: 'remove',
              output: `{
\t\t"name": "test",
\t\t"browserslist": {
\t\t\t
\t\t\t"production": [ "last 1 version", "> 1%", "not dead" ]
\t\t}
}
`,
            },
          ],
        },
      ],
      options: [
        {
          ignoreProperties: ['development'],
        },
      ],
    },
  ],
  valid: [
    `{}`,
    `[]`,
    `{ "name": "test", "files": [] }`,
    `{ "name": "test", "files": ["index.js"] }`,
    `{ "name": "test", "peerDependencies": { "eslint": ">=8.0.0" } }`,
    `{ "name": "test", "dependencies": { "eslint": ">=8.0.0" } }`,
    `{ "name": "test", "devDependencies": { "eslint": ">=8.0.0" } }`,
    `{ "name": "test", "scripts": { "lint": "eslint --fix ." } }`,
    `{ "name": "test", "peerDependencyMeta": { "@altano/repository-tools": { "optional": true } } }`,
    `{ "name": "test", "peerDependencyMeta": { "@altano/repository-tools": { "optional": true, "test": [{"test": ["1"]}] } } }`,
    `{ "name": "test", "peerDependencyMeta": { "@altano/repository-tools": { "optional": true, "test": ["field1"] } } }`,
    {
      code: `{ "name": "test", "browserslist": [] }`,
      options: [
        {
          ignoreProperties: ['browserslist'],
        },
      ],
    },
    {
      code: `{ "name": "test", "browserslist": { "development": [], "production": [ "last 1 version", "> 1%", "not dead" ] } }`,
      options: [
        {
          ignoreProperties: ['browserslist'],
        },
      ],
    },
  ],
});
