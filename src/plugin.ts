import { createRequire } from 'node:module';

import jsonPlugin from '@eslint/json';
import { type ESLint, type Linter } from 'eslint';
import { toCompatRule } from 'eslint-json-compat-utils';

import type { LegacyRuleModule, RuleModule } from './createRule.ts';
import binNameCasing from './rules/bin-name-casing.ts';
import consistentPackageManagerDeclaration from './rules/consistent-package-manager-declaration.ts';
import consistentPropertyAliases from './rules/consistent-property-aliases.ts';
import exportsSubpathsStyle from './rules/exports-subpaths-style.ts';
import noEmptyFields from './rules/no-empty-fields.ts';
import noLocalDependencies from './rules/no-local-dependencies.ts';
import noNonportableScripts from './rules/no-nonportable-scripts.ts';
import noRedundantFiles from './rules/no-redundant-files.ts';
import noRedundantPublishConfig from './rules/no-redundant-publishConfig.ts';
import orderProperties from './rules/order-properties.ts';
import preferRollingWorkspaceSpec from './rules/prefer-rolling-workspace-spec.ts';
import preferScopedName from './rules/prefer-scoped-name.ts';
import repositoryShorthand from './rules/repository-shorthand.ts';
import requireAttribution from './rules/require-attribution.ts';
import requireOverrideRestrictions from './rules/require-override-restrictions.ts';
import requirePackageJsonExport from './rules/require-package-json-export.ts';
import requireRules from './rules/require-properties.ts';
import restrictDependencyRanges from './rules/restrict-dependency-ranges.ts';
import restrictDistTags from './rules/restrict-dist-tags.ts';
import restrictPrivateProperties from './rules/restrict-private-properties.ts';
import restrictTopLevelProperties from './rules/restrict-top-level-properties.ts';
import scriptsNameCasing from './rules/scripts-name-casing.ts';
import sortCollections from './rules/sort-collections.ts';
import specifyPeersLocally from './rules/specify-peers-locally.ts';
import uniqueDependencies from './rules/unique-dependencies.ts';
import validAuthor from './rules/valid-author.ts';
import validPeerDependenciesMetaRelationship from './rules/valid-peerDependenciesMeta-relationship.ts';
import basicValidRules from './rules/valid-properties.ts';
import validRepositoryDirectory from './rules/valid-repository-directory.ts';

const require = createRequire(import.meta.url);

/** Rules created with `jsonc-eslint-parser`. To be migrated to \@eslint/json. */
const legacyRules: Record<string, LegacyRuleModule> = {
  'bin-name-casing': binNameCasing,
  'consistent-property-aliases': consistentPropertyAliases,
  'exports-subpaths-style': exportsSubpathsStyle,
  'no-empty-fields': noEmptyFields,
  'no-local-dependencies': noLocalDependencies,
  'no-nonportable-scripts': noNonportableScripts,
  'no-redundant-files': noRedundantFiles,
  'no-redundant-publishConfig': noRedundantPublishConfig,
  'order-properties': orderProperties,
  'prefer-scoped-name': preferScopedName,
  'prefer-rolling-workspace-spec': preferRollingWorkspaceSpec,
  'require-attribution': requireAttribution,
  'require-override-restrictions': requireOverrideRestrictions,
  'require-package-json-export': requirePackageJsonExport,
  ...requireRules,
  'repository-shorthand': repositoryShorthand,
  'restrict-dependency-ranges': restrictDependencyRanges,
  'restrict-dist-tags': restrictDistTags,
  'restrict-private-properties': restrictPrivateProperties,
  'restrict-top-level-properties': restrictTopLevelProperties,
  'scripts-name-casing': scriptsNameCasing,
  'sort-collections': sortCollections,
  'specify-peers-locally': specifyPeersLocally,
  'unique-dependencies': uniqueDependencies,
  'valid-author': validAuthor,
  ...basicValidRules,
  'valid-peerDependenciesMeta-relationship': validPeerDependenciesMetaRelationship,
  'valid-repository-directory': validRepositoryDirectory,
};

const language = 'json/json';

/** Rules wrapped by `eslint-json-compat-utils` to work with \@eslint/json. */
const wrappedRules: Record<string, LegacyRuleModule> = Object.fromEntries(
  Object.entries(legacyRules).map(([name, rule]) => [name, toCompatRule(rule)]),
);

// Add `meta.languages` to enforce use of the json/json language.
for (const rule of Object.values(wrappedRules)) {
  // Manually add the `languages` property in the types, since ESLint v9 types doesn't include it (resulting in a type check error in CI).
  // Rework this once we've dropped v9 support.
  (rule.meta as { languages?: string[] }).languages ??= [language];
}

// All rules: New rules and Legacy rules wrapped by `eslint-json-compat-utils`
const rules: Record<string, RuleModule> = {
  'consistent-package-manager-declaration': consistentPackageManagerDeclaration,
  ...wrappedRules,
};

const recommendedRules: Linter.RulesRecord = {
  ...Object.fromEntries(
    Object.entries(rules)
      .filter(([, rule]) => rule.meta.docs?.recommended)
      .map(([name]) => ['package-json/' + name, 'error' as const]),
  ),
};

const stylisticRules: Linter.RulesRecord = {
  ...Object.fromEntries(
    Object.entries(rules)
      .filter(([, rule]) => rule.meta.docs?.category === 'Stylistic')
      .map(([name]) => ['package-json/' + name, 'error' as const]),
  ),
};

const { name, version } = require('../package.json') as {
  name: string;
  version: string;
};

export interface Configs extends NonNullable<ESLint.Plugin['configs']> {
  recommended: Linter.Config;
  stylistic: Linter.Config;
}

export interface Plugin {
  configs: Configs;
  meta: {
    name: string;
    version: string;
  };
  /** Typed with ESLint's own rule type, so that it matches whichever version of ESLint is installed. */
  rules: NonNullable<ESLint.Plugin['rules']>;
}

export const plugin: Plugin = {
  configs: {
    recommended: {
      files: ['**/package.json'],
      language,
      name: 'package-json/recommended',
      plugins: {
        json: jsonPlugin,
        get 'package-json'() {
          return plugin;
        },
      },
      rules: recommendedRules,
    },
    stylistic: {
      files: ['**/package.json'],
      language,
      name: 'package-json/stylistic',
      plugins: {
        json: jsonPlugin,
        get 'package-json'() {
          return plugin;
        },
      },
      rules: stylisticRules,
    },
  },
  meta: {
    name,
    version,
  },
  // ESLint v9's rule type isn't compatible with the types for `json` language rules, so it needs a cast.
  // Remove when v9 support is dropped.
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-type-assertion -- only unnecessary with v10+ types
  rules: rules as Plugin['rules'],
};
