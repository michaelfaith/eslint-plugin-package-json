import fs from 'node:fs';
import path from 'node:path';

/**
 * The entries that mark the root of a repository, in order of precedence, each with a cache of
 * the roots (or `null` if there is none) by the directory that the lookup starts in.
 */
const rootCaches = new Map(
  ['.git', '.jj', '.svn', '.sl', '.hg'].map((marker) => [marker, new Map<string, string | null>()]),
);

const findUp = (
  directory: string,
  marker: string,
  cache: Map<string, string | null>,
): string | null => {
  const cached = cache.get(directory);
  if (cached !== undefined) {
    return cached;
  }

  let root: string | null;
  // Only check for existence, since `.git` is a file in worktrees and submodules.
  if (fs.existsSync(path.join(directory, marker))) {
    root = directory;
  } else {
    const parent = path.dirname(directory);
    root = parent === directory ? null : findUp(parent, marker, cache);
  }

  cache.set(directory, root);
  return root;
};

/**
 * Finds the root of the repository that contains a directory. This looks for the version control
 * system's own directory, rather than running its CLI, because starting a process is far slower.
 * @param directory The directory to start looking from
 * @returns The root of the repository or `null` if not found.
 */
export const findRepositoryRoot = (directory: string): string | null => {
  for (const [marker, cache] of rootCaches) {
    const root = findUp(directory, marker, cache);
    if (root !== null) {
      return root;
    }
  }

  return null;
};
