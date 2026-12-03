import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

import { type AgentName, AGENTS, type DetectResult, LOCK_FILES } from './constants.ts';

/** Detected package managers (or `null` if none) by the directory that the lookup starts in */
const packageManagerCache = new Map<string, DetectResult | null>();

const userAgentRegex = /^(.+?)\/(\S+)?/;

function getPackageManagerFromUserAgent(): DetectResult | null {
  const userAgentMatch = process.env.npm_config_user_agent?.match(userAgentRegex);

  if (userAgentMatch) {
    const name = userAgentMatch[1] as AgentName;
    const version = userAgentMatch[2];

    if (AGENTS.includes(name)) {
      return { name, version };
    }
  }

  return null;
}

function* lookup(cwd: string = process.cwd()): Generator<string> {
  let directory = path.resolve(cwd);
  const { root } = path.parse(directory);

  while (directory && directory !== root) {
    yield directory;

    directory = path.dirname(directory);
  }
}

function parsePackageJson(filepath: string): DetectResult | null {
  return filepath && fs.existsSync(filepath) ? handlePackageManager(filepath) : null;
}

/**
 * Detects the package manager used in the project. The result is cached for each `cwd`.
 * @param cwd The directory to start looking from, e.g. ESLint's `cwd`
 * @returns The detected package manager or `null` if not found.
 */
export function detectPackageManager(cwd: string = process.cwd()): DetectResult | null {
  const cached = packageManagerCache.get(cwd);
  if (cached !== undefined) {
    return cached;
  }

  const result = findPackageManager(cwd);
  packageManagerCache.set(cwd, result);
  return result;
}

function findPackageManager(cwd: string): DetectResult | null {
  const strategies = ['lockfile', 'packageManager-field', 'user-agent'];

  for (const directory of lookup(cwd)) {
    for (const strategy of strategies) {
      switch (strategy) {
        case 'lockfile': {
          // Rush monorepos wrap pnpm with `rush-pnpm`; detect them before
          // falling back to the regular lock file lookup.
          if (fs.existsSync(path.join(directory, 'rush.json'))) {
            return { name: 'pnpm' };
          }
          // Look up for lock files
          // eslint-disable-next-line unicorn/prefer-object-iterable-methods
          for (const lock of Object.keys(LOCK_FILES)) {
            if (fs.existsSync(path.join(directory, lock))) {
              const name = LOCK_FILES[lock];
              const result = parsePackageJson(path.join(directory, 'package.json'));
              return result ?? { name };
            }
          }
          break;
        }
        case 'packageManager-field': {
          // Look up for package.json
          const result = parsePackageJson(path.join(directory, 'package.json'));
          if (result) {
            return result;
          }
          break;
        }
        case 'user-agent': {
          const result = getPackageManagerFromUserAgent();
          if (result) {
            return result;
          }
          break;
        }
      }
    }
  }

  return null;
}

interface PackageJson {
  packageManager?: string;
  devEngines?: { packageManager?: { name?: string; version?: string } };
}

/**
 * Gets the package manager that a package.json declares in `packageManager`, or else in
 * `devEngines.packageManager`.
 * @param pkg The package.json's contents
 * @returns The name and the version, or `undefined` if neither field declares one. A version
 * range is kept as is, since e.g. `>=10` also allows versions after 10.
 */
export function getNameAndVersion(
  pkg: PackageJson,
): { name: string; version: string | undefined } | undefined {
  if (typeof pkg.packageManager === 'string') {
    // e.g. `pnpm@10.0.0+sha512.abc`, without the hash
    const [name, version] = pkg.packageManager.replace(/^\^/, '').split('@', 2);
    return { name, version: version ? version.split('+', 1)[0] : undefined };
  }

  const { name, version } = pkg.devEngines?.packageManager ?? {};
  return typeof name === 'string'
    ? { name, version: typeof version === 'string' ? version : undefined }
    : undefined;
}

function handlePackageManager(filepath: string): DetectResult | null {
  // read `packageManager` field in package.json using an optional custom parser
  try {
    const content = fs.readFileSync(filepath, 'utf8');
    const pkg = JSON.parse(content) as PackageJson;

    const nameAndVer = getNameAndVersion(pkg);
    if (nameAndVer) {
      const name = nameAndVer.name as AgentName;
      const version = nameAndVer.version;
      return { name, version };
    }
  } catch {
    /* empty */
  }
  return null;
}
