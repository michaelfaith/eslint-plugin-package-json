import { type AST, getStaticJSONValue } from 'jsonc-eslint-parser';
import {
  analyzeScript,
  applyFix,
  formatPlatforms,
  formatRunners,
  getRunner,
  type Platform,
  PLATFORMS,
  type Runner,
  RUNNER_AGNOSTIC_SCRIPTS,
  RUNNERS,
} from 'package-json-scripts-portability';

import { createLegacyRule } from '../createRule.ts';
import { findLegacyPropertyWithKeyValue } from '../utils/findLegacyPropertyWithKeyValue.ts';
import { mapStringLiteralOffsets } from '../utils/mapStringLiteralOffsets.ts';
import {
  detectPackageManager,
  getNameAndVersion,
} from '../utils/packageManager/detectPackageManager.ts';
import { isJSONStringLiteral } from '../utils/predicates/index.ts';

/**
 * Fields with the dependencies whose binaries scripts can run. Not `peerDependencies`: package
 * managers don't reliably install a package's own peers, so packages also list them in
 * `devDependencies` when their scripts need them.
 */
const DEPENDENCY_PROPERTIES: readonly string[] = [
  'dependencies',
  'devDependencies',
  'optionalDependencies',
];

/**
 * Gets the names of the package's dependencies, whose binaries are available to scripts.
 * @param node The package.json's root object
 * @returns Names from `dependencies`, `devDependencies` and `optionalDependencies`
 */
const getDependencyNames = (node: AST.JSONObjectExpression) =>
  DEPENDENCY_PROPERTIES.flatMap((key) => {
    const dependencies = findLegacyPropertyWithKeyValue(node.properties, key)?.value;
    return dependencies?.type === 'JSONObjectExpression'
      ? dependencies.properties.flatMap((property) =>
          isJSONStringLiteral(property.key) ? [property.key.value] : [],
        )
      : [];
  });

/** What runs the scripts when the package doesn't specify its package manager */
const FALLBACK_RUNNER = 'npm' satisfies Runner;

/** Package managers, any of which can run install scripts and `prepare` of published packages */
const PACKAGE_MANAGER_RUNNERS: readonly Runner[] = RUNNERS.filter((runner) => runner !== 'node');

/**
 * Gets the platforms that the package supports, according to its `os` field. Like npm, it reads
 * a string as a list with one platform, `!` as blocking a platform, and `["any"]` as all platforms.
 * @param node The package.json's root object
 * @returns The supported platforms
 */
const getPackagePlatforms = (node: AST.JSONObjectExpression): readonly Platform[] => {
  const os = findLegacyPropertyWithKeyValue(node.properties, 'os')?.value;
  // Without any strings (e.g. without `os`), all platforms are allowed
  const values = (os?.type === 'JSONArrayExpression' ? os.elements : [os]).flatMap((element) =>
    element && isJSONStringLiteral(element) ? [element.value] : [],
  );
  if (values.length === 1 && values[0] === 'any') {
    return PLATFORMS;
  }

  const allowed = new Set<string>();
  const blocked = new Set<string>();
  for (const value of values) {
    if (value.startsWith('!')) {
      blocked.add(value.slice(1));
    } else {
      allowed.add(value);
    }
  }

  return PLATFORMS.filter(
    (platform) => (allowed.size === 0 || allowed.has(platform)) && !blocked.has(platform),
  );
};

/** Yarn of an unknown version, which can be Yarn v1 or v2+ */
const YARN_RUNNERS: readonly Runner[] = ['yarn-classic', 'yarn'];

/**
 * Gets what runs the package's scripts: the package manager in its `packageManager` or
 * `devEngines.packageManager` field, or else the one detected for the project, e.g. from the
 * lockfile at the root of a monorepo.
 * @param node The package.json's root object
 * @param cwd ESLint's working directory, where the detection starts
 * @returns The runners, or `undefined` if the package manager is unknown or can't be detected
 */
const getPackageRunners = (
  node: AST.JSONObjectExpression,
  cwd: string,
): readonly Runner[] | undefined => {
  const packageManagerField = findLegacyPropertyWithKeyValue(
    node.properties,
    'packageManager',
  )?.value;
  const devEngines = findLegacyPropertyWithKeyValue(node.properties, 'devEngines')?.value;
  const packageManager =
    getNameAndVersion({
      // Its shape is checked there
      devEngines:
        devEngines?.type === 'JSONObjectExpression' ? getStaticJSONValue(devEngines) : undefined,
      packageManager:
        packageManagerField && isJSONStringLiteral(packageManagerField)
          ? packageManagerField.value
          : undefined,
    }) ?? detectPackageManager(cwd);

  if (!packageManager?.name) {
    return undefined;
  }

  const runner = getRunner(packageManager.name, packageManager.version);
  if (runner) {
    return [runner];
  }

  return packageManager.name === 'yarn' ? YARN_RUNNERS : undefined;
};

// eslint-disable-next-line @typescript-eslint/no-deprecated
const rule = createLegacyRule({
  create(context) {
    const {
      ignoreCommands = [],
      ignoreScriptPatterns = [],
      ignoreScripts = [],
      platforms,
      runner,
      shellEmulator,
    } = context.options[0] ?? {};

    const runnerOption = typeof runner === 'string' ? [runner] : runner;
    const ignoreScriptRegexes = ignoreScriptPatterns.map((pattern) => new RegExp(pattern));

    const isScriptIgnored = (scriptName: string) =>
      ignoreScripts.includes(scriptName) ||
      ignoreScriptRegexes.some((regex) => regex.test(scriptName));

    return {
      'Program > JSONExpressionStatement > JSONObjectExpression'(node: AST.JSONObjectExpression) {
        const scripts = findLegacyPropertyWithKeyValue(node.properties, 'scripts')?.value;
        if (scripts?.type !== 'JSONObjectExpression') {
          return;
        }

        const privateValue = findLegacyPropertyWithKeyValue(node.properties, 'private')?.value;
        const isPublishable = !(
          privateValue?.type === 'JSONLiteral' && privateValue.value === true
        );
        const dependencies = getDependencyNames(node);
        const packageRunners = runnerOption ??
          getPackageRunners(node, context.cwd) ?? [FALLBACK_RUNNER];

        for (const property of scripts.properties) {
          if (
            !isJSONStringLiteral(property.key) ||
            !isJSONStringLiteral(property.value) ||
            isScriptIgnored(property.key.value)
          ) {
            continue;
          }

          // Install scripts of published packages run on the consumers' machines, with any package
          // manager and its default settings, on the platforms that `os` allows. So does `prepare`,
          // for git dependencies
          const runsForConsumers = isPublishable && RUNNER_AGNOSTIC_SCRIPTS.has(property.key.value);
          const scriptRunners = runsForConsumers ? PACKAGE_MANAGER_RUNNERS : packageRunners;
          const valueNode = property.value;
          const issues = analyzeScript(valueNode.value, {
            dependencies,
            ignoreCommands,
            platforms: platforms ?? (runsForConsumers ? getPackagePlatforms(node) : PLATFORMS),
            runner: scriptRunners,
            // The runners for install scripts and `prepare` are already picked above
            runnerAgnosticScripts: false,
            shellEmulator: !runsForConsumers && shellEmulator,
          });

          if (issues.length === 0) {
            continue;
          }

          const offsets = mapStringLiteralOffsets(
            context.sourceCode.getText(valueNode),
            valueNode.value,
          );
          const getLoc = (sourceOffsets: readonly number[], offset: number) =>
            context.sourceCode.getLocFromIndex(valueNode.range[0] + sourceOffsets[offset]);

          for (const issue of issues) {
            const { fix } = issue;
            const formattedPlatforms = formatPlatforms(issue.platforms);
            // Name the runners if only some of them have the issue
            const where =
              issue.runners.length < scriptRunners.length
                ? `${formattedPlatforms} with ${formatRunners(issue.runners)}`
                : formattedPlatforms;

            context.report({
              data: { ...issue.data, platforms: where },
              loc: offsets
                ? { end: getLoc(offsets, issue.end), start: getLoc(offsets, issue.pos) }
                : valueNode.loc,
              messageId: issue.messageId,
              suggest: fix && [
                {
                  data: { description: fix.description },
                  fix: (fixer) =>
                    fixer.replaceText(valueNode, JSON.stringify(applyFix(valueNode.value, fix))),
                  messageId: 'applyFix',
                },
              ],
            });
          }
        }
      },
    };
  },
  meta: {
    defaultOptions: [{}],
    docs: {
      category: 'Best Practices',
      description: "Reports individual `scripts` that likely won't work on all platforms.",
      recommended: false,
    },
    hasSuggestions: true,
    messages: {
      applyFix: '{{ description }}',
      inconsistentBehavior:
        '{{ syntax }} works differently on {{ platforms }}: {{ reason }}. {{ suggestion }}',
      unsupportedCommand: '`{{ command }}` is not available on {{ platforms }}. {{ suggestion }}',
      unsupportedSyntax: '{{ syntax }} is not supported on {{ platforms }}. {{ suggestion }}',
      unsupportedUsage:
        '`{{ usage }}` is not supported on {{ platforms }}: {{ reason }}. {{ suggestion }}',
    },
    schema: [
      {
        additionalProperties: false,
        properties: {
          ignoreCommands: {
            description:
              'Commands that should not be reported, e.g. because they are available on all platforms you target.',
            items: { type: 'string' },
            type: 'array',
          },
          ignoreScriptPatterns: {
            description: 'Regex patterns for script names to ignore.',
            items: { type: 'string' },
            type: 'array',
          },
          ignoreScripts: {
            description: 'Specific script names to ignore.',
            items: { type: 'string' },
            type: 'array',
          },
          platforms: {
            description:
              'Platforms that scripts need to work on. Defaults to all platforms, except for install scripts and `prepare` of published packages, which default to the platforms allowed by the `os` field of package.json.',
            items: { enum: PLATFORMS, type: 'string' },
            minItems: 1,
            type: 'array',
            uniqueItems: true,
          },
          runner: {
            description: `What runs the scripts: a package manager, \`node\` for \`node --run\`, or a list of them, to report what breaks with any of them. Defaults to the package manager in \`packageManager\` or \`devEngines.packageManager\` fields of package.json, or the one detected for the project (e.g. from the lockfile at the root of a monorepo), or \`${FALLBACK_RUNNER}\` otherwise. Install scripts and \`prepare\` of published packages are always checked with all package managers.`,
            oneOf: [
              { description: 'One runner.', enum: RUNNERS },
              {
                description: 'Multiple runners.',
                items: { enum: RUNNERS },
                minItems: 1,
                type: 'array',
                uniqueItems: true,
              },
            ],
          },
          shellEmulator: {
            description:
              "Whether pnpm's `shell-emulator` setting is on, so that pnpm runs scripts with Yarn's portable shell, which supports POSIX shell syntax on all platforms.",
            type: 'boolean',
          },
        },
        type: 'object',
      },
    ],
    type: 'problem',
  },
  name: 'no-nonportable-scripts',
});

export default rule;
