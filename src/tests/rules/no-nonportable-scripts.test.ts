import process from 'node:process';

import { expect, vi } from 'vitest';

import rule from '../../rules/no-nonportable-scripts.ts';
import type * as DetectPackageManager from '../../utils/packageManager/detectPackageManager.ts';
import { detectPackageManager } from '../../utils/packageManager/detectPackageManager.ts';
import { legacyRuleTester } from './ruleTester.ts';

// Otherwise, packages that don't declare a package manager would get this repository's pnpm
vi.mock('../../utils/packageManager/detectPackageManager.ts', async (importOriginal) => ({
  ...(await importOriginal<typeof DetectPackageManager>()),
  detectPackageManager: vi.fn(() => null),
}));

/**
 * Makes the project's package manager detection find the given one during a test, and checks that
 * the detection starts in ESLint's working directory.
 * @param result What the detection finds
 * @returns The test's `before` and `after` hooks
 */
const detecting = (result: ReturnType<typeof detectPackageManager>) => ({
  after: () => {
    for (const call of vi.mocked(detectPackageManager).mock.calls) {
      expect(call).toEqual([process.cwd()]);
    }
    vi.mocked(detectPackageManager).mockReturnValue(null);
  },
  before: () => vi.mocked(detectPackageManager).mockClear().mockReturnValue(result),
});

const RM_SUGGESTION = 'Use `rimraf` instead.';
const DEFAULT_SUGGESTION = 'Use a cross-platform package or a Node.js script instead.';
const DEL_SUGGESTION =
  "Use `rimraf` instead (del-cli's `del` alias is shadowed by cmd.exe's builtin on Windows).";
const CROSS_ENV_SUGGESTION = 'Use `cross-env` instead.';
const RIMRAF_FIX = { description: 'Replace `rm -rf` with `rimraf`.' };
const CROSS_ENV_FIX = { description: 'Prefix the command with `cross-env`.' };

/**
 * Creates the source of a package.json file with the given scripts.
 * @param scripts Mapping of script names to their commands.
 * @param extra Additional top-level properties.
 * @returns The package.json source.
 */
function packageJson(scripts: Record<string, string>, extra: Record<string, unknown> = {}) {
  return JSON.stringify({ ...extra, scripts }, null, 2);
}

legacyRuleTester.run('no-nonportable-scripts', rule, {
  invalid: [
    {
      code: `{
  "scripts": {
    "clean": "rm -rf dist"
  }
}`,
      errors: [
        {
          column: 15,
          data: { command: 'rm', platforms: 'Windows', suggestion: RM_SUGGESTION },
          endColumn: 17,
          endLine: 3,
          line: 3,
          messageId: 'unsupportedCommand',
          suggestions: [
            {
              data: RIMRAF_FIX,
              messageId: 'applyFix',
              output: `{
  "scripts": {
    "clean": "rimraf dist"
  }
}`,
            },
          ],
        },
      ],
      name: 'POSIX command',
    },
    {
      code: `{
  "scripts": {
    "lint": "eslint \\"src\\" 'x'"
  }
}`,
      errors: [
        {
          column: 29,
          data: {
            platforms: 'Windows',
            reason: "cmd.exe doesn't treat single quotes as quotes, so they're passed on literally",
            suggestion: 'Use escaped double quotes (`\\"`) instead.',
            syntax: "The single-quoted string `'x'`",
          },
          endColumn: 32,
          endLine: 3,
          line: 3,
          messageId: 'inconsistentBehavior',
          suggestions: [
            {
              data: { description: 'Use escaped double quotes instead.' },
              messageId: 'applyFix',
              output: `{
  "scripts": {
    "lint": "eslint \\"src\\" \\"x\\""
  }
}`,
            },
          ],
        },
      ],
      name: 'location after escaped quotes',
    },
    {
      code: `{
  "scripts": {
    "release": "[ \\"$CI\\" == true ] && npm publish"
  }
}`,
      errors: [
        {
          column: 17,
          data: {
            platforms: 'Linux',
            reason: 'dash, the `sh` of Debian/Ubuntu, only supports `=` for comparing strings',
            suggestion: 'Use `=` instead.',
            usage: '[ ... == ... ]',
          },
          endColumn: 29,
          endLine: 3,
          line: 3,
          messageId: 'unsupportedUsage',
          suggestions: [
            {
              data: { description: 'Replace `==` with `=`.' },
              messageId: 'applyFix',
              output: `{
  "scripts": {
    "release": "[ \\"$CI\\" = true ] && npm publish"
  }
}`,
            },
          ],
        },
      ],
      name: "dash's string comparison",
      options: [{ platforms: ['linux'] }],
    },
    {
      code: `{
  "scripts": {
    "x": "\\u0072m -rf dist"
  }
}`,
      errors: [
        {
          column: 11,
          data: { command: 'rm', platforms: 'Windows', suggestion: RM_SUGGESTION },
          endColumn: 18,
          endLine: 3,
          line: 3,
          messageId: 'unsupportedCommand',
          suggestions: [
            {
              data: RIMRAF_FIX,
              messageId: 'applyFix',
              output: `{
  "scripts": {
    "x": "rimraf dist"
  }
}`,
            },
          ],
        },
      ],
      name: 'location with unicode escapes',
    },
    {
      code: packageJson({
        build: 'NODE_ENV=production tsc; mkdir -p dist && eslint src/**/*.ts',
      }),
      errors: [
        {
          column: 15,
          data: {
            platforms: 'Windows',
            suggestion: CROSS_ENV_SUGGESTION,
            syntax: 'The inline environment variable assignment `NODE_ENV=production`',
          },
          endColumn: 34,
          endLine: 3,
          line: 3,
          messageId: 'unsupportedSyntax',
          suggestions: [
            {
              data: CROSS_ENV_FIX,
              messageId: 'applyFix',
              output: packageJson({
                build: 'cross-env NODE_ENV=production tsc; mkdir -p dist && eslint src/**/*.ts',
              }),
            },
          ],
        },
        {
          column: 38,
          data: {
            platforms: 'Windows',
            suggestion: 'Use `&&` instead.',
            syntax: 'The `;` command separator',
          },
          endColumn: 39,
          endLine: 3,
          line: 3,
          messageId: 'unsupportedSyntax',
          suggestions: [
            {
              data: {
                description: 'Replace `;` with `&&`, which stops at the first failing command.',
              },
              messageId: 'applyFix',
              output: packageJson({
                build: 'NODE_ENV=production tsc && mkdir -p dist && eslint src/**/*.ts',
              }),
            },
          ],
        },
        {
          column: 40,
          data: {
            platforms: 'Windows',
            reason: "cmd.exe's `mkdir` doesn't support POSIX options",
            suggestion: 'Use a Node.js script instead.',
            usage: 'mkdir -p',
          },
          endColumn: 48,
          endLine: 3,
          line: 3,
          messageId: 'unsupportedUsage',
        },
        {
          column: 64,
          data: {
            platforms: 'macOS, Linux, and Windows',
            reason:
              "`sh` doesn't support recursive `**` globs, and cmd.exe doesn't expand globs at all",
            suggestion:
              'Quote it with escaped double quotes (`\\"`) and let the tool expand it instead.',
            syntax: 'The unquoted glob `src/**/*.ts`',
          },
          endColumn: 75,
          endLine: 3,
          line: 3,
          messageId: 'inconsistentBehavior',
          suggestions: [
            {
              data: { description: 'Quote it with escaped double quotes.' },
              messageId: 'applyFix',
              output: packageJson({
                build: 'NODE_ENV=production tsc; mkdir -p dist && eslint "src/**/*.ts"',
              }),
            },
          ],
        },
      ],
      name: 'multiple issues in one script',
    },
    {
      code: packageJson({ clean: 'del /q dist', open: 'open http://localhost' }),
      errors: [
        {
          column: 15,
          data: { command: 'del', platforms: 'macOS and Linux', suggestion: DEL_SUGGESTION },
          endColumn: 18,
          endLine: 3,
          line: 3,
          messageId: 'unsupportedCommand',
        },
        {
          column: 14,
          data: {
            command: 'open',
            platforms: 'Linux and Windows',
            suggestion: DEFAULT_SUGGESTION,
          },
          endColumn: 18,
          endLine: 4,
          line: 4,
          messageId: 'unsupportedCommand',
        },
      ],
      name: 'Windows and macOS commands',
    },
    {
      code: packageJson({ open: 'open http://localhost' }, { os: ['darwin'] }),
      errors: [
        {
          column: 14,
          data: {
            command: 'open',
            platforms: 'Linux and Windows',
            suggestion: DEFAULT_SUGGESTION,
          },
          endColumn: 18,
          endLine: 6,
          line: 6,
          messageId: 'unsupportedCommand',
        },
      ],
      name: 'os field does not affect development scripts',
    },
    {
      code: packageJson({ postinstall: 'open http://localhost' }, { os: ['darwin', 'win32'] }),
      errors: [
        {
          column: 21,
          data: { command: 'open', platforms: 'Windows', suggestion: DEFAULT_SUGGESTION },
          endColumn: 25,
          endLine: 7,
          line: 7,
          messageId: 'unsupportedCommand',
        },
      ],
      name: 'install scripts of published packages are checked for the platforms in os',
    },
    {
      code: packageJson({ preinstall: 'open http://localhost' }, { os: ['!win32'] }),
      errors: [
        {
          column: 20,
          data: { command: 'open', platforms: 'Linux', suggestion: DEFAULT_SUGGESTION },
          endColumn: 24,
          endLine: 6,
          line: 6,
          messageId: 'unsupportedCommand',
        },
      ],
      name: 'platforms excluded by the os field',
    },
    {
      code: packageJson({ postinstall: 'open http://localhost' }, { os: ['darwin'] }),
      errors: [
        {
          column: 21,
          data: { command: 'open', platforms: 'Windows', suggestion: DEFAULT_SUGGESTION },
          endColumn: 25,
          endLine: 6,
          line: 6,
          messageId: 'unsupportedCommand',
        },
      ],
      name: 'platforms option overrides the os field',
      options: [{ platforms: ['win32'] }],
    },
    {
      code: packageJson(
        { postinstall: 'open http://localhost' },
        { os: ['darwin'], private: true },
      ),
      errors: [
        {
          column: 21,
          data: {
            command: 'open',
            platforms: 'Linux and Windows',
            suggestion: DEFAULT_SUGGESTION,
          },
          endColumn: 25,
          endLine: 7,
          line: 7,
          messageId: 'unsupportedCommand',
        },
      ],
      name: 'install scripts of private packages are development scripts',
    },
    {
      code: packageJson({ 'clean:darwin:linux': 'del dist', 'clean:win32': 'rm -rf dist' }),
      errors: [
        {
          column: 28,
          data: { command: 'del', platforms: 'macOS and Linux', suggestion: DEL_SUGGESTION },
          endColumn: 31,
          endLine: 3,
          line: 3,
          messageId: 'unsupportedCommand',
        },
        {
          column: 21,
          data: { command: 'rm', platforms: 'Windows', suggestion: RM_SUGGESTION },
          endColumn: 23,
          endLine: 4,
          line: 4,
          messageId: 'unsupportedCommand',
          suggestions: [
            {
              data: RIMRAF_FIX,
              messageId: 'applyFix',
              output: packageJson({
                'clean:darwin:linux': 'del dist',
                'clean:win32': 'rimraf dist',
              }),
            },
          ],
        },
      ],
      name: 'script names do not limit platforms',
    },
    {
      code: packageJson({ build: 'rm -rf dist', 'clean:dist': 'rm -rf dist' }),
      errors: [
        {
          column: 15,
          data: { command: 'rm', platforms: 'Windows', suggestion: RM_SUGGESTION },
          endColumn: 17,
          endLine: 3,
          line: 3,
          messageId: 'unsupportedCommand',
          suggestions: [
            {
              data: RIMRAF_FIX,
              messageId: 'applyFix',
              output: packageJson({ build: 'rimraf dist', 'clean:dist': 'rm -rf dist' }),
            },
          ],
        },
      ],
      name: 'ignoreScriptPatterns only ignores matching scripts',
      options: [{ ignoreScriptPatterns: ['^clean:'] }],
    },
    {
      code: packageJson({ build: 'NODE_ENV=production tsc' }, { packageManager: 'yarn@1.22.22' }),
      errors: [
        {
          column: 15,
          data: {
            platforms: 'Windows',
            suggestion: CROSS_ENV_SUGGESTION,
            syntax: 'The inline environment variable assignment `NODE_ENV=production`',
          },
          endColumn: 34,
          endLine: 4,
          line: 4,
          messageId: 'unsupportedSyntax',
          suggestions: [
            {
              data: CROSS_ENV_FIX,
              messageId: 'applyFix',
              output: packageJson(
                { build: 'cross-env NODE_ENV=production tsc' },
                { packageManager: 'yarn@1.22.22' },
              ),
            },
          ],
        },
      ],
      name: 'Yarn v1 uses the system shell',
    },
    {
      code: packageJson(
        { build: 'NODE_ENV=production tsc && rm -rf tmp' },
        { packageManager: 'yarn@4.5.0' },
      ),
      errors: [
        {
          column: 42,
          data: { command: 'rm', platforms: 'Windows', suggestion: RM_SUGGESTION },
          endColumn: 44,
          endLine: 4,
          line: 4,
          messageId: 'unsupportedCommand',
          suggestions: [
            {
              data: RIMRAF_FIX,
              messageId: 'applyFix',
              output: packageJson(
                { build: 'NODE_ENV=production tsc && rimraf tmp' },
                { packageManager: 'yarn@4.5.0' },
              ),
            },
          ],
        },
      ],
      name: "Yarn v2+'s portable shell still lacks POSIX commands",
    },
    {
      code: packageJson(
        { build: 'NODE_ENV=production tsc && rm -rf tmp' },
        { devEngines: { packageManager: { name: 'yarn', version: '4.5.0' } } },
      ),
      errors: [
        {
          column: 42,
          data: { command: 'rm', platforms: 'Windows', suggestion: RM_SUGGESTION },
          endColumn: 44,
          endLine: 9,
          line: 9,
          messageId: 'unsupportedCommand',
          suggestions: [
            {
              data: RIMRAF_FIX,
              messageId: 'applyFix',
              output: packageJson(
                { build: 'NODE_ENV=production tsc && rimraf tmp' },
                { devEngines: { packageManager: { name: 'yarn', version: '4.5.0' } } },
              ),
            },
          ],
        },
      ],
      name: 'Yarn v2+ from devEngines.packageManager',
    },
    {
      code: packageJson({ build: 'if true; then tsc; fi' }, { packageManager: 'yarn@4.5.0' }),
      errors: [
        {
          column: 15,
          data: {
            platforms: 'macOS, Linux, and Windows',
            suggestion: 'Use a Node.js script instead.',
            syntax: 'The shell `if` statement',
          },
          endColumn: 17,
          endLine: 4,
          line: 4,
          messageId: 'unsupportedSyntax',
        },
      ],
      name: "syntax that Yarn's portable shell doesn't support",
    },
    {
      code: packageJson({ build: 'NODE_ENV=production tsc' }, { packageManager: 'yarn@4.5.0' }),
      errors: [
        {
          column: 15,
          data: {
            platforms: 'Windows',
            suggestion: CROSS_ENV_SUGGESTION,
            syntax: 'The inline environment variable assignment `NODE_ENV=production`',
          },
          endColumn: 34,
          endLine: 4,
          line: 4,
          messageId: 'unsupportedSyntax',
          suggestions: [
            {
              data: CROSS_ENV_FIX,
              messageId: 'applyFix',
              output: packageJson(
                { build: 'cross-env NODE_ENV=production tsc' },
                { packageManager: 'yarn@4.5.0' },
              ),
            },
          ],
        },
      ],
      name: 'runner option overrides the packageManager field',
      options: [{ runner: 'npm' }],
    },
    {
      code: packageJson(
        { postinstall: 'NODE_ENV=production node setup.js' },
        { packageManager: 'yarn@4.5.0' },
      ),
      errors: [
        {
          column: 21,
          data: {
            platforms: 'Windows with aube, npm, pnpm, pnpm v10, upm, and Yarn v1',
            suggestion: CROSS_ENV_SUGGESTION,
            syntax: 'The inline environment variable assignment `NODE_ENV=production`',
          },
          endColumn: 40,
          endLine: 4,
          line: 4,
          messageId: 'unsupportedSyntax',
          suggestions: [
            {
              data: CROSS_ENV_FIX,
              messageId: 'applyFix',
              output: packageJson(
                { postinstall: 'cross-env NODE_ENV=production node setup.js' },
                { packageManager: 'yarn@4.5.0' },
              ),
            },
          ],
        },
      ],
      name: "install scripts of published packages run with the consumers' package manager",
    },
    {
      code: packageJson({ postinstall: 'NODE_ENV=production node setup.js' }),
      errors: [
        {
          column: 21,
          data: {
            platforms: 'Windows with aube, npm, pnpm, pnpm v10, upm, and Yarn v1',
            suggestion: CROSS_ENV_SUGGESTION,
            syntax: 'The inline environment variable assignment `NODE_ENV=production`',
          },
          endColumn: 40,
          endLine: 3,
          line: 3,
          messageId: 'unsupportedSyntax',
          suggestions: [
            {
              data: CROSS_ENV_FIX,
              messageId: 'applyFix',
              output: packageJson({ postinstall: 'cross-env NODE_ENV=production node setup.js' }),
            },
          ],
        },
      ],
      name: 'runner option does not apply to install scripts of published packages',
      options: [{ runner: 'yarn' }],
    },
    {
      code: packageJson({ clean: 'del dist' }, { devDependencies: { 'del-cli': '^6.0.0' } }),
      errors: [
        {
          column: 15,
          data: {
            platforms: 'Windows',
            reason: "cmd.exe's builtin `del` takes precedence over del-cli's `del` binary",
            suggestion: 'Use `del-cli` instead.',
            syntax: '`del`',
          },
          endColumn: 18,
          endLine: 6,
          line: 6,
          messageId: 'inconsistentBehavior',
          suggestions: [
            {
              data: { description: 'Replace `del` with `del-cli`.' },
              messageId: 'applyFix',
              output: packageJson(
                { clean: 'del-cli dist' },
                { devDependencies: { 'del-cli': '^6.0.0' } },
              ),
            },
          ],
        },
      ],
      name: "del-cli's `del` alias is shadowed by cmd.exe's builtin",
    },
    {
      code: `{
  "scripts": {
    "x": "rm \\
-rf dist"
  }
}`,
      errors: [
        {
          column: 10,
          data: { command: 'rm', platforms: 'Windows', suggestion: RM_SUGGESTION },
          endColumn: 10,
          endLine: 4,
          line: 3,
          messageId: 'unsupportedCommand',
          suggestions: [
            {
              data: RIMRAF_FIX,
              messageId: 'applyFix',
              output: `{
  "scripts": {
    "x": "rimraf dist"
  }
}`,
            },
          ],
        },
      ],
      name: 'reports the whole string when offsets cannot be mapped',
    },
    {
      code: packageJson({ postinstall: 'open http://localhost' }, { os: true }),
      errors: [
        {
          column: 21,
          data: {
            command: 'open',
            platforms: 'Linux and Windows',
            suggestion: DEFAULT_SUGGESTION,
          },
          endColumn: 25,
          endLine: 4,
          line: 4,
          messageId: 'unsupportedCommand',
        },
      ],
      name: 'an invalid os field allows all platforms',
    },
    {
      code: packageJson({ postinstall: 'open http://localhost' }, { os: ['!win32', '!darwin', 1] }),
      errors: [
        {
          column: 21,
          data: { command: 'open', platforms: 'Linux', suggestion: DEFAULT_SUGGESTION },
          endColumn: 25,
          endLine: 8,
          line: 8,
          messageId: 'unsupportedCommand',
        },
      ],
      name: 'only blocked platforms in os',
    },
    {
      code: packageJson(
        { build: 'cross-env CACHE=$HOME/.cache tsc' },
        { packageManager: 'yarn@1.22.22' },
      ),
      errors: [
        {
          column: 31,
          data: {
            platforms: 'Windows',
            reason: "Windows doesn't set it, so `cross-env` replaces it with an empty string",
            suggestion: 'Use a Node.js script instead.',
            syntax: 'The variable `$HOME`',
          },
          endColumn: 36,
          endLine: 4,
          line: 4,
          messageId: 'inconsistentBehavior',
        },
      ],
      name: "Yarn v1 doesn't set HOME",
    },
    {
      code: packageJson({ build: 'cross-env CACHE=$HOME/.cache tsc' }),
      errors: [
        {
          column: 31,
          data: {
            platforms: 'Windows with pnpm',
            reason: "Windows doesn't set it, so `cross-env` replaces it with an empty string",
            suggestion: 'Use a Node.js script instead.',
            syntax: 'The variable `$HOME`',
          },
          endColumn: 36,
          endLine: 3,
          line: 3,
          messageId: 'inconsistentBehavior',
        },
      ],
      name: 'several runners report what breaks with any of them',
      options: [{ runner: ['npm', 'pnpm'] }],
    },
    {
      code: packageJson(
        { build: 'cross-env CACHE=$HOME/.cache tsc' },
        { devEngines: { packageManager: { name: 'pnpm', version: '>=10' } } },
      ),
      errors: [
        {
          column: 31,
          data: {
            platforms: 'Windows',
            reason: "Windows doesn't set it, so `cross-env` replaces it with an empty string",
            suggestion: 'Use a Node.js script instead.',
            syntax: 'The variable `$HOME`',
          },
          endColumn: 36,
          endLine: 9,
          line: 9,
          messageId: 'inconsistentBehavior',
        },
      ],
      name: "version ranges that allow pnpm v11+, which doesn't set HOME",
    },
    {
      code: packageJson(
        { build: 'cross-env CACHE=$HOME/.cache tsc' },
        { packageManager: 'pnpm@11.0.0' },
      ),
      errors: [
        {
          column: 31,
          data: {
            platforms: 'Windows',
            reason: "Windows doesn't set it, so `cross-env` replaces it with an empty string",
            suggestion: 'Use a Node.js script instead.',
            syntax: 'The variable `$HOME`',
          },
          endColumn: 36,
          endLine: 4,
          line: 4,
          messageId: 'inconsistentBehavior',
        },
      ],
      name: "pnpm v11+ doesn't set HOME",
    },
    {
      code: packageJson({ prepare: 'cross-env CACHE=$HOME/.cache tsc' }, { os: ['win32'] }),
      errors: [
        {
          column: 33,
          data: {
            platforms: 'Windows with aube, pnpm, upm, and Yarn v1',
            reason: "Windows doesn't set it, so `cross-env` replaces it with an empty string",
            suggestion: 'Use a Node.js script instead.',
            syntax: 'The variable `$HOME`',
          },
          endColumn: 38,
          endLine: 6,
          line: 6,
          messageId: 'inconsistentBehavior',
        },
      ],
      name: 'prepare of published packages runs with any package manager',
    },
    {
      code: packageJson(
        { postinstall: './node_modules/.bin/patch-package' },
        { packageManager: 'yarn@1.22.22' },
      ),
      errors: [
        {
          column: 21,
          data: {
            platforms: 'Windows with aube, npm, pnpm, pnpm v10, and upm',
            suggestion:
              'cmd.exe treats `/` as an option prefix; run files with `node`, and binaries by their name instead.',
            syntax: 'Running a command by its path (`./node_modules/.bin/patch-package`)',
          },
          endColumn: 54,
          endLine: 4,
          line: 4,
          messageId: 'unsupportedSyntax',
          suggestions: [
            {
              data: {
                description: 'Replace `./node_modules/.bin/patch-package` with `patch-package`.',
              },
              messageId: 'applyFix',
              output: packageJson(
                { postinstall: 'patch-package' },
                { packageManager: 'yarn@1.22.22' },
              ),
            },
          ],
        },
      ],
      name: "install scripts of published packages don't run with the package's Yarn v1",
    },
    {
      code: packageJson({ postinstall: 'rm -rf dist' }, { os: ['any'] }),
      errors: [
        {
          column: 21,
          data: { command: 'rm', platforms: 'Windows', suggestion: RM_SUGGESTION },
          endColumn: 23,
          endLine: 6,
          line: 6,
          messageId: 'unsupportedCommand',
          suggestions: [
            {
              data: RIMRAF_FIX,
              messageId: 'applyFix',
              output: packageJson({ postinstall: 'rimraf dist' }, { os: ['any'] }),
            },
          ],
        },
      ],
      name: '`any` in os allows all platforms',
    },
    {
      code: packageJson({ postinstall: 'NODE_ENV=production node setup.js' }),
      errors: [
        {
          column: 21,
          data: {
            platforms: 'Windows with aube, npm, pnpm, pnpm v10, upm, and Yarn v1',
            suggestion: CROSS_ENV_SUGGESTION,
            syntax: 'The inline environment variable assignment `NODE_ENV=production`',
          },
          endColumn: 40,
          endLine: 3,
          line: 3,
          messageId: 'unsupportedSyntax',
          suggestions: [
            {
              data: CROSS_ENV_FIX,
              messageId: 'applyFix',
              output: packageJson({ postinstall: 'cross-env NODE_ENV=production node setup.js' }),
            },
          ],
        },
      ],
      name: "shellEmulator doesn't apply to the consumers' pnpm",
      options: [{ shellEmulator: true }],
    },
    {
      code: packageJson({ build: 'NODE_ENV=production tsc' }, { packageManager: 'npm@11.0.0' }),
      errors: [
        {
          column: 15,
          data: {
            platforms: 'Windows',
            suggestion: CROSS_ENV_SUGGESTION,
            syntax: 'The inline environment variable assignment `NODE_ENV=production`',
          },
          endColumn: 34,
          endLine: 4,
          line: 4,
          messageId: 'unsupportedSyntax',
          suggestions: [
            {
              data: CROSS_ENV_FIX,
              messageId: 'applyFix',
              output: packageJson(
                { build: 'cross-env NODE_ENV=production tsc' },
                { packageManager: 'npm@11.0.0' },
              ),
            },
          ],
        },
      ],
      name: "the package's own package manager takes precedence over the detected one",
      ...detecting({ name: 'yarn', version: '4.5.0' }),
    },
    {
      code: packageJson({ build: 'cross-env CACHE=$HOME/.cache tsc' }),
      errors: [
        {
          column: 31,
          data: {
            platforms: 'Windows',
            reason: "Windows doesn't set it, so `cross-env` replaces it with an empty string",
            suggestion: 'Use a Node.js script instead.',
            syntax: 'The variable `$HOME`',
          },
          endColumn: 36,
          endLine: 3,
          line: 3,
          messageId: 'inconsistentBehavior',
        },
      ],
      name: 'pnpm detected from its lockfile, whose version is unknown, may not set HOME',
      ...detecting({ name: 'pnpm' }),
    },
    {
      code: packageJson({ build: 'NODE_ENV=production tsc' }),
      errors: [
        {
          column: 15,
          data: {
            platforms: 'Windows with Yarn v1',
            suggestion: CROSS_ENV_SUGGESTION,
            syntax: 'The inline environment variable assignment `NODE_ENV=production`',
          },
          endColumn: 34,
          endLine: 3,
          line: 3,
          messageId: 'unsupportedSyntax',
          suggestions: [
            {
              data: CROSS_ENV_FIX,
              messageId: 'applyFix',
              output: packageJson({ build: 'cross-env NODE_ENV=production tsc' }),
            },
          ],
        },
      ],
      name: 'Yarn of an unknown version, e.g. from its lockfile, is checked as Yarn v1 and v2+',
      ...detecting({ name: 'yarn' }),
    },
    {
      // All package managers have the issue on Windows, but only Yarn v2+ elsewhere
      code: packageJson(
        { postinstall: 'if [ -d .git ]; then husky; fi' },
        { os: ['darwin', 'linux'] },
      ),
      errors: [
        {
          column: 21,
          data: {
            platforms: 'macOS and Linux with Yarn',
            suggestion: 'Use a Node.js script instead.',
            syntax: 'The shell `if` statement',
          },
          endColumn: 23,
          endLine: 7,
          line: 7,
          messageId: 'unsupportedSyntax',
        },
      ],
      name: 'only names the package managers that have the issue on the checked platforms',
    },
  ],
  valid: [
    packageJson({ build: 'tsc; vite build' }, { packageManager: 'yarn@4.5.0+sha512.abcdef' }),
    packageJson({ build: '# A comment-only script' }),

    '{}',
    '{ "scripts": [] }',
    '{ "scripts": { "build": 123, "test": null } }',
    '{ "dependencies": { cpy: "^1.0.0" }, "scripts": { "build": "cpy assets dist" } }',
    packageJson({
      build: 'tsc && vite build',
      clean: 'rimraf dist',
      lint: 'eslint "src/**/*.ts"',
      start: 'cross-env NODE_ENV=production node server.js',
    }),
    {
      code: packageJson({ clean: 'rm -rf dist' }),
      options: [{ platforms: ['darwin', 'linux'] }],
    },
    packageJson({ postinstall: 'rm -rf dist' }, { os: ['darwin', 'linux'] }),
    // npm and pnpm v10 set `HOME`, and Yarn v1 replaces `/` with `\` in command names on Windows
    packageJson({ build: 'cross-env CACHE=$HOME/.cache tsc' }),
    packageJson({ build: 'cross-env CACHE=$HOME/.cache tsc' }, { packageManager: 'pnpm@10.0.0' }),
    packageJson(
      { build: 'cross-env CACHE=$HOME/.cache tsc' },
      { devEngines: { packageManager: { name: 'pnpm', version: '^10.0.0' } } },
    ),
    packageJson(
      { build: 'cross-env CACHE=$HOME/.cache tsc' },
      { devEngines: { packageManager: { name: 'pnpm', version: '<11.0.0' } } },
    ),
    packageJson({ prepare: 'cross-env CACHE=$HOME/.cache tsc' }, { private: true }),
    // Unknown package managers run the scripts like npm
    packageJson({ build: 'cross-env CACHE=$HOME/.cache tsc' }, { packageManager: 'bun@1.3.0' }),
    // The package manager detected for the project, e.g. at the root of a monorepo, runs scripts
    // of packages that don't declare one
    {
      code: packageJson({ build: 'NODE_ENV=production tsc' }),
      ...detecting({ name: 'yarn', version: '4.5.0' }),
    },
    // npm reads a string as a list with one platform
    packageJson({ postinstall: 'open http://localhost' }, { os: 'darwin' }),
    packageJson({ lint: './node_modules/.bin/eslint .' }, { packageManager: 'yarn@1.22.22' }),
    packageJson({ postinstall: 'rm -rf dist' }, { os: ['freebsd'] }),
    {
      code: packageJson({ clean: 'rm -rf dist', open: 'open http://localhost' }),
      options: [{ ignoreScripts: ['clean', 'open'] }],
    },
    {
      code: packageJson({ 'clean:dist': 'rm -rf dist', 'clean:tmp': 'rm -rf tmp' }),
      options: [{ ignoreScriptPatterns: ['^clean:'] }],
    },
    {
      code: packageJson({ clean: 'rm -rf dist && cp a b' }),
      options: [{ ignoreCommands: ['rm', 'cp'] }],
    },
    packageJson(
      { build: "NODE_ENV=production tsc; prettier --write '**/*.md'" },
      { packageManager: 'yarn@4.5.0' },
    ),
    packageJson(
      { postinstall: 'NODE_ENV=production node setup.js' },
      { packageManager: 'yarn@4.5.0', private: true },
    ),
    {
      code: packageJson({ build: 'NODE_ENV=production tsc' }),
      options: [{ runner: 'yarn' }],
    },
    {
      code: packageJson({ build: 'NODE_ENV=production tsc' }, { packageManager: 'pnpm@11.0.0' }),
      options: [{ shellEmulator: true }],
    },
    {
      code: packageJson({ build: 'rm -rf dist' }),
      filename: 'not-a-package.json',
    },
  ],
});
