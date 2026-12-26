import path from 'node:path';

import { beforeEach, describe, expect, it, vi } from 'vitest';

const existsSync = vi.fn<(file: string) => boolean>();

vi.mock('node:fs', () => ({
  default: { existsSync },
}));

const importFindRepositoryRoot = async () => await import('./findRepositoryRoot.ts');

const base = path.resolve('/base');

const mockExistingPaths = (...paths: string[]) => {
  const existing = new Set(paths.map((existingPath) => path.join(base, existingPath)));
  existsSync.mockImplementation((file) => existing.has(file));
};

describe('findRepositoryRoot', () => {
  beforeEach(() => {
    vi.resetModules();
    existsSync.mockReset();
  });

  it.each(['.git', '.jj', '.svn', '.sl', '.hg'])(
    'should find the closest parent directory that contains %s',
    async (marker) => {
      mockExistingPaths(`repo/${marker}`);

      const { findRepositoryRoot } = await importFindRepositoryRoot();

      expect(findRepositoryRoot(path.join(base, 'repo/packages/a'))).toBe(path.join(base, 'repo'));
    },
  );

  it('should return the directory itself when it is the root', async () => {
    mockExistingPaths('repo/.git');

    const { findRepositoryRoot } = await importFindRepositoryRoot();

    expect(findRepositoryRoot(path.join(base, 'repo'))).toBe(path.join(base, 'repo'));
  });

  it('should prefer git over other version control systems', async () => {
    mockExistingPaths('repo/.git', 'repo/packages/.hg');

    const { findRepositoryRoot } = await importFindRepositoryRoot();

    expect(findRepositoryRoot(path.join(base, 'repo/packages/a'))).toBe(path.join(base, 'repo'));
  });

  it('should find the inner root of a nested repository after the outer one is cached', async () => {
    mockExistingPaths('repo/.git', 'repo/nested/.git');

    const { findRepositoryRoot } = await importFindRepositoryRoot();

    expect(findRepositoryRoot(path.join(base, 'repo/a'))).toBe(path.join(base, 'repo'));
    expect(findRepositoryRoot(path.join(base, 'repo/nested/a'))).toBe(
      path.join(base, 'repo/nested'),
    );
  });

  it('should only check the directories that are not cached yet', async () => {
    mockExistingPaths('repo/.git');

    const { findRepositoryRoot } = await importFindRepositoryRoot();
    findRepositoryRoot(path.join(base, 'repo/packages/a'));
    existsSync.mockClear();

    expect(findRepositoryRoot(path.join(base, 'repo/packages/b'))).toBe(path.join(base, 'repo'));
    expect(existsSync).toHaveBeenCalledExactlyOnceWith(path.join(base, 'repo/packages/b/.git'));
  });

  it('should return null and cache the result when there is no repository', async () => {
    mockExistingPaths();

    const { findRepositoryRoot } = await importFindRepositoryRoot();

    expect(findRepositoryRoot(path.join(base, 'packages/a'))).toBeNull();
    existsSync.mockClear();
    expect(findRepositoryRoot(path.join(base, 'packages/a'))).toBeNull();
    expect(existsSync).not.toHaveBeenCalled();
  });
});
