import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { afterAll } from 'vitest';

import rule from '../../rules/valid-repository-directory.ts';
import { ruleTester } from './ruleTester.ts';

ruleTester.run('valid-repository-directory (no repository)', rule, {
  invalid: [
    {
      code: `{
	"repository": {
		"directory": "nonexistent"
	}
}
`,
      errors: [
        {
          column: 16,
          endColumn: 29,
          endLine: 3,
          line: 3,
          messageId: 'mismatched',
          suggestions: [],
        },
      ],
      filename: '/Users/face/src/package.json',
      name: `invalid directory`,
    },
    {
      code: `{
    "repository": {
        "directory": "book"
    }
}
`,
      errors: [
        {
          column: 22,
          endColumn: 28,
          endLine: 3,
          line: 3,
          messageId: 'mismatched',
          suggestions: [],
        },
      ],
      filename: '/Users/face/bookkeeper/package.json',
      name: `don't match on path substring`,
    },
    {
      code: `{
    "repository": {
        "directory": "src"
    }
}
`,
      errors: [
        {
          column: 22,
          endColumn: 27,
          endLine: 3,
          line: 3,
          messageId: 'mismatched',
          suggestions: [],
        },
      ],
      filename: '/Users/face/src/project/package.json',
      name: `path is valid, but not end of path`,
    },
  ],
  valid: [
    `{}`,
    `{ "repository": "" }`,
    `{ "repository": "michaelfaith/eslint-plugin-package-json" }`,
    `{ "repository": "https://github.com/michaelfaith/eslint-plugin-package-json" }`,
    `{ "repository": { "directory": null } }`,
    `{ "repository": {} }`,
    `{ "repository": null }`,
    `{ "repository": [{ "directory": "nonexistent" }] }`,
    `{ "repository": { "directory": {} } }`,
    `{ "repository": { "directory": true } }`,
    `{ "repository": { "directory": ["nonexistent"] } }`,
    `{ "repository": { "nested": { "directory": "nonexistent" } } }`,
    `{ "config": { "repository": { "directory": "nonexistent" } } }`,
    `{ "directory": "nonexistent" }`,
    {
      code: `{ "repository": { "directory": "nonexistent" } }`,
      filename: '/Users/face/src/project/not-a-package.json',
      name: `not a package.json`,
    },
    `{
	"repository": {
		"directory": 123
	}
}
`,
    {
      code: `{
    "repository": {
        "directory": "project"
    }
}
`,
      filename: '/Users/face/src/project/package.json',
    },
    {
      code: `{
	"repository": {
		"directory": "deeply/nested"
	}
}
`,
      filename: '/Users/face/src/deeply/nested/package.json',
    },
    {
      code: `{ "repository": { "directory": "/Users/face/src/project" } }`,
      filename: `/Users/face/src/project/package.json`,
      name: `full, absolute path to package.json`,
    },
  ],
});

const thisRepoDirectory = path.resolve(import.meta.dirname, '..', '..', '..');
ruleTester.run('valid-repository-directory (this repository)', rule, {
  invalid: [
    {
      code: `{
	"repository": {
		"directory": "nonexistent"
	}
}
`,
      errors: [
        {
          column: 16,
          endColumn: 29,
          endLine: 3,
          line: 3,
          messageId: 'mismatched',
          suggestions: [
            {
              data: { expected: '' },
              messageId: 'replace',
              output: `{
	"repository": {
		"directory": ""
	}
}
`,
            },
          ],
        },
      ],
      filename: path.resolve(thisRepoDirectory, './package.json'),
      name: `root package.json`,
    },
    {
      code: `{
	"repository": {
		"directory": "nonexistent"
	}
}
`,
      errors: [
        {
          column: 16,
          endColumn: 29,
          endLine: 3,
          line: 3,
          messageId: 'mismatched',
          suggestions: [
            {
              data: {
                expected: 'src/tests/__fixtures__/valid-local-dependency',
              },
              messageId: 'replace',
              output: `{
	"repository": {
		"directory": "src/tests/__fixtures__/valid-local-dependency"
	}
}
`,
            },
          ],
        },
      ],
      filename: path.resolve(
        thisRepoDirectory,
        './src/tests/__fixtures__/valid-local-dependency/package.json',
      ),
      name: `nested package.json`,
    },
  ],
  valid: [
    {
      code: `{ "repository": { "directory": "" } }`,
      filename: `${thisRepoDirectory}/package.json`,

      name: `root package.json`,
    },
    {
      code: `{ "repository": { "directory": "src/tests/__fixtures__/valid-local-dependency" } }`,
      filename: path.resolve(
        thisRepoDirectory,
        './src/tests/__fixtures__/valid-local-dependency/package.json',
      ),
      name: `nested package.json`,
    },
  ],
});

// These can't be fixtures, because git doesn't allow a `.git` entry to be committed.
const temporaryDirectory = fs.mkdtempSync(path.join(os.tmpdir(), 'valid-repository-directory-'));
for (const repository of ['app', 'app/nested', 'app-two']) {
  fs.mkdirSync(path.join(temporaryDirectory, repository, '.git'), { recursive: true });
}
fs.mkdirSync(path.join(temporaryDirectory, 'app/worktree'));
fs.writeFileSync(path.join(temporaryDirectory, 'app/worktree/.git'), 'gitdir: elsewhere');
fs.symlinkSync(
  path.join(temporaryDirectory, 'app'),
  path.join(temporaryDirectory, 'linked'),
  'junction',
);

afterAll(() => {
  fs.rmSync(temporaryDirectory, { force: true, recursive: true });
});

ruleTester.run('valid-repository-directory (multiple repositories)', rule, {
  invalid: [
    {
      code: `{ "repository": { "directory": "nested/packages/a" } }`,
      errors: [
        {
          column: 32,
          endColumn: 51,
          endLine: 1,
          line: 1,
          messageId: 'mismatched',
          suggestions: [
            {
              data: { expected: 'packages/a' },
              messageId: 'replace',
              output: `{ "repository": { "directory": "packages/a" } }`,
            },
          ],
        },
      ],
      filename: path.join(temporaryDirectory, 'app/nested/packages/a/package.json'),
      name: 'directory relative to the outer repository',
    },
  ],
  valid: [
    // The outer repository comes first, so that its root is already cached for the others
    { name: 'outer repository', repository: 'app' },
    { name: 'repository nested in another', repository: 'app/nested' },
    { name: 'worktree nested in its repository', repository: 'app/worktree' },
    { name: `sibling whose name starts with another's`, repository: 'app-two' },
    { name: 'symlinked repository', repository: 'linked' },
  ].map(({ name, repository }) => ({
    code: `{ "repository": { "directory": "packages/a" } }`,
    filename: path.join(temporaryDirectory, repository, 'packages/a/package.json'),
    name,
  })),
});
