# ESLint v9 Support

We support ESLint `>=9.15.0`, which means supporting two majors.
`9.15.0` is the minimum because that's the oldest version `@eslint/json` supports ([reference](../plans/parser-to-language-migration/research.md#compatibility)).
ESLint v9 reached [end of life](https://eslint.org/version-support/) on 2026-08-06, but it's still widely used, so we're keeping support for it in v2 of the plugin.

This document lists everything that exists only because of that support, so that it can all be removed when we drop it.
Dropping v9 is a breaking change, so it can only happen in a major version.

> [!IMPORTANT]
> If you add another workaround for v9, add it to this list, and leave a comment in the code that says it can be removed with v9 support.

## Workarounds

### The public `rules` type

**Where:** the `Plugin` interface in [`src/plugin.ts`](../../src/plugin.ts)

The public `rules` are typed with ESLint's own type, rather than ours:

```ts
rules: NonNullable<ESLint.Plugin['rules']>;
```

The types for `json` language rules (`JSONRuleModule`) aren't assignable to the rule type in ESLint v9.
If we published our own type, then registering the plugin directly in a TypeScript config would fail to type-check on v9:

```ts
plugins: {
  'package-json': packageJson,
},
```

Using ESLint's type means that it resolves to whichever version the user has installed.
The downside is that we lose what we know about our own rules.
For example, `meta` becomes optional, which is why `scripts/create-rule-migration-issues.ts` needs `rule.meta?.docs?.url`.

**When v9 is dropped:** change the type to `Record<string, RuleModule>`, and remove the `?.` after `meta` in the script.
Keep the type annotation on `rules` in `src/index.ts`, since `isolatedDeclarations` will need it.

### The `meta.languages` cast

**Where:** the loop over `wrappedRules` in [`src/plugin.ts`](../../src/plugin.ts)

```ts
(rule.meta as { languages?: string[] }).languages ??= [language];
```

ESLint v9's types don't include `meta.languages`, so this failed when we type-checked the whole project against v9.
We only do that with v10 now, so **this cast can already be removed**, without waiting for v9 to be dropped.

The loop itself has nothing to do with v9.
It goes away once every rule has been migrated to the `json` language.

### Assertion options in the rule testers

**Where:** both testers in [`src/tests/rules/ruleTester.ts`](../../src/tests/rules/ruleTester.ts)

```ts
...(isGreaterThanOrEqual(ESLint.version, '10.0.0') && {
  assertionOptions: {
    requireData: true,
    requireMessage: true,
  },
}),
```

`assertionOptions` was added to `RuleTester` in v10, and our unit tests run on both versions.
This means that the stricter assertions are only checked on v10.

**When v9 is dropped:** pass `assertionOptions` unconditionally, and remove the `ESLint` and `isGreaterThanOrEqual` imports.

## Tests and CI

### The ESLint v9 types project

**Where:** [`e2e/types-eslint-9`](../../e2e/types-eslint-9)

This project type-checks a config that uses our published types against ESLint `9.15.0`.
It's what catches regressions in [the public `rules` type](#the-public-rules-type).

- It has to register the plugin directly, because the shared configs on their own don't catch the problem.
- It uses a plain `Linter.Config[]`, because `defineConfig` was only added in `9.22.0`.
- `.github/renovate.json` has a package rule that stops ESLint being updated in this project.

**When v9 is dropped:** delete the project and the Renovate package rule, then run `pnpm install` in `e2e` to update the lockfile.
Keep `e2e/types-eslint-10`.

### The ESLint v9 test jobs

**Where:** the `test_node` job in [`.github/workflows/ci.yml`](../../.github/workflows/ci.yml)

The unit tests run on both ESLint v9 and v10, for every version of Node.js that we test.

**When v9 is dropped:** remove `9` from the `eslint-version` matrix.
If that leaves a single version and the matrix is removed too, the job names will change, so the required checks for `main` and `beta` need to be updated to match.

## Dropping v9

In addition to the changes above:

1. Update the `eslint` range in `peerDependencies`.
2. Search the repository for `v9` and `ESLint 9`, in case something is missing from this list.
3. Delete this document.
