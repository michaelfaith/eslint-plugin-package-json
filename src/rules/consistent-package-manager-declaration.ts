import type { JSONRuleDefinition } from '@eslint/json';
import type { AnyNode, MemberNode, ObjectNode, ValueNode } from '@humanwhocodes/momoa';
import detectIndent from 'detect-indent';
import { detectNewlineGraceful } from 'detect-newline';
import type { Rule } from 'eslint';
import { normalize } from 'verkit';

import { createRule } from '../createRule.ts';
import { findMembersWithNames, findMemberWithName } from '../utils/findMemberWithNameValue.ts';

const PREFER_VALUES = ['devEngines', 'packageManager'] as const;
type PreferValue = (typeof PREFER_VALUES)[number];

interface PackageManagerSpec {
  name: string;
  version: string;
  /** Whether moving this declaration to the other field would drop information */
  isLossy: boolean;
}

/** `name@version`, optionally followed by a Corepack integrity hash (e.g. `+sha512.<hex>`) */
const PACKAGE_MANAGER_FIELD_REGEX = /^(?<name>[^@\s]+)@(?<version>[^+\s]+)(?<hash>\+\S+)?$/;

/**
 * Same as the `name` group from `PACKAGE_MANAGER_FIELD_REGEX`, so that the result can be read back
 */
const PACKAGE_MANAGER_NAME_REGEX = /^[^@\s]+$/;

const isExactVersion = (version: string) => normalize(version) === version;

const parsePackageManagerField = (node: ValueNode): PackageManagerSpec | undefined => {
  if (node.type !== 'String') {
    return undefined;
  }

  const groups = PACKAGE_MANAGER_FIELD_REGEX.exec(node.value)?.groups;

  // `devEngines` doesn't support the integrity hash
  return groups && isExactVersion(groups.version)
    ? { name: groups.name, version: groups.version, isLossy: !!groups.hash }
    : undefined;
};

const parseDevEnginesPackageManager = (node: ValueNode): PackageManagerSpec | undefined => {
  if (node.type !== 'Object') {
    return undefined;
  }

  const [nameMember, versionMember] = findMembersWithNames(node.members, ['name', 'version']);

  if (!nameMember || !versionMember) {
    return undefined;
  }

  const name = nameMember.value;
  const version = versionMember.value;

  // The `packageManager` field only accepts a plain name and an exact version (not a range),
  // and doesn't support `onFail` (or anything else)
  return name.type === 'String' &&
    PACKAGE_MANAGER_NAME_REGEX.test(name.value) &&
    version.type === 'String' &&
    isExactVersion(version.value)
    ? { name: name.value, version: version.value, isLossy: node.members.length > 2 }
    : undefined;
};

/**
 * Whether `source` can be removed without losing anything that `target` doesn't already declare.
 */
const isRedundantWith = (source?: PackageManagerSpec, target?: PackageManagerSpec) =>
  !!source &&
  !!target &&
  !source.isLossy &&
  source.name === target.name &&
  source.version === target.version;

type MessageIds =
  | 'moveToDevEngines'
  | 'moveToPackageManager'
  | 'preferDevEngines'
  | 'preferPackageManager'
  | 'removeDevEnginesPackageManager'
  | 'removePackageManager';
interface RuleOptions {
  prefer: PreferValue;
}

const rule: JSONRuleDefinition = createRule<MessageIds, [RuleOptions]>({
  create(context) {
    const prefer = context.options[0].prefer;

    const { sourceCode } = context;
    const { text } = sourceCode;

    /**
     * Removes a property that has at least one sibling, along with its separating
     * comma and whitespace, so that no blank line is left behind.
     */
    const removeProperty = (fixer: Rule.RuleFixer, property: MemberNode, parent: ObjectNode) => {
      const { members } = parent;
      const index = members.indexOf(property);
      const nextProperty = members.at(index + 1);

      const [propertyStart, propertyEnd] = sourceCode.getRange(property);
      return fixer.removeRange(
        nextProperty
          ? [propertyStart, sourceCode.getRange(nextProperty)[0]]
          : [sourceCode.getRange(members[index - 1])[1], propertyEnd],
      );
    };

    const indentedNewline = (indent: string): string => detectNewlineGraceful(text) + indent;

    const formatJson = (value: unknown, baseIndent: string): string => {
      const { indent, type } = detectIndent(text);
      const indentUnit = type === 'tab' ? '\t' : indent;
      return JSON.stringify(value, null, indentUnit).split('\n').join(indentedNewline(baseIndent));
    };

    const getLineIndent = (node: AnyNode): string => {
      const line = sourceCode.lines[node.loc.start.line - 1];
      return line.slice(0, line.length - line.trimStart().length);
    };

    const addProperty = (
      fixer: Rule.RuleFixer,
      object: ObjectNode,
      key: string,
      value: unknown,
    ) => {
      const lastProperty = object.members.at(-1);
      if (lastProperty) {
        const indent = getLineIndent(lastProperty);
        return fixer.insertTextAfterRange(
          sourceCode.getRange(lastProperty),
          `,${indentedNewline(indent)}${JSON.stringify(key)}: ${formatJson(value, indent)}`,
        );
      }

      return fixer.replaceText(object, formatJson({ [key]: value }, getLineIndent(object)));
    };

    const report = (
      node: MemberNode,
      messageId: 'preferDevEngines' | 'preferPackageManager',
      fix?: {
        lossless: boolean;
        messageId:
          | 'moveToDevEngines'
          | 'moveToPackageManager'
          | 'removeDevEnginesPackageManager'
          | 'removePackageManager';
        run: Rule.ReportFixer;
      },
    ) => {
      context.report({
        messageId,
        node,
        ...(fix &&
          (fix.lossless
            ? { fix: fix.run }
            : { suggest: [{ fix: fix.run, messageId: fix.messageId }] })),
      });
    };

    return {
      Object: (node) => {
        // Bail out if this is not the root object node.
        if (sourceCode.getParent(node)?.type !== 'Document') {
          return;
        }
        const packageManagerProperty = findMemberWithName(node.members, 'packageManager');
        const devEnginesProperty = findMemberWithName(node.members, 'devEngines');
        const devEngines =
          devEnginesProperty?.value.type === 'Object' ? devEnginesProperty.value : undefined;
        const devEnginesPackageManagerProperty =
          devEngines && findMemberWithName(devEngines.members, 'packageManager');

        if (prefer === 'devEngines') {
          if (!packageManagerProperty) {
            return;
          }

          const source = parsePackageManagerField(packageManagerProperty.value);

          // `devEngines` already declares one, so the top-level field can only be removed
          if (devEnginesPackageManagerProperty) {
            report(packageManagerProperty, 'preferDevEngines', {
              lossless: isRedundantWith(
                source,
                parseDevEnginesPackageManager(devEnginesPackageManagerProperty.value),
              ),
              messageId: 'removePackageManager',
              run: (fixer) => removeProperty(fixer, packageManagerProperty, node),
            });
            return;
          }

          // Moving needs a parsable value and somewhere valid to move it to
          if (!source || (devEnginesProperty && !devEngines)) {
            report(packageManagerProperty, 'preferDevEngines');
            return;
          }

          const packageManager = { name: source.name, version: source.version };
          report(packageManagerProperty, 'preferDevEngines', {
            lossless: !source.isLossy,
            messageId: 'moveToDevEngines',
            run: (fixer) =>
              devEngines
                ? [
                    removeProperty(fixer, packageManagerProperty, node),
                    addProperty(fixer, devEngines, 'packageManager', packageManager),
                  ]
                : fixer.replaceText(
                    packageManagerProperty,
                    `"devEngines": ${formatJson({ packageManager }, getLineIndent(packageManagerProperty))}`,
                  ),
          });
          return;
        }

        if (!devEnginesProperty || !devEngines || !devEnginesPackageManagerProperty) {
          return;
        }

        // When `packageManager` is the only `devEngines` entry, the whole `devEngines` property
        // can be removed
        const isOnlyDevEngine = devEngines.members.length === 1;
        const source = parseDevEnginesPackageManager(devEnginesPackageManagerProperty.value);

        // The top-level field already exists, so `devEngines.packageManager` can only be removed
        if (packageManagerProperty) {
          report(devEnginesPackageManagerProperty, 'preferPackageManager', {
            lossless: isRedundantWith(
              source,
              parsePackageManagerField(packageManagerProperty.value),
            ),
            messageId: 'removeDevEnginesPackageManager',
            run: (fixer) =>
              removeProperty(
                fixer,
                isOnlyDevEngine ? devEnginesProperty : devEnginesPackageManagerProperty,
                isOnlyDevEngine ? node : devEngines,
              ),
          });
          return;
        }

        if (!source) {
          report(devEnginesPackageManagerProperty, 'preferPackageManager');
          return;
        }

        const packageManagerText = `"packageManager": ${JSON.stringify(`${source.name}@${source.version}`)}`;
        report(devEnginesPackageManagerProperty, 'preferPackageManager', {
          lossless: !source.isLossy,
          messageId: 'moveToPackageManager',
          run: (fixer) =>
            isOnlyDevEngine
              ? fixer.replaceText(devEnginesProperty, packageManagerText)
              : [
                  removeProperty(fixer, devEnginesPackageManagerProperty, devEngines),
                  fixer.insertTextBefore(
                    devEnginesProperty,
                    `${packageManagerText},${indentedNewline(getLineIndent(devEnginesProperty))}`,
                  ),
                ],
        });
      },
    };
  },
  meta: {
    defaultOptions: [{ prefer: 'devEngines' }],
    docs: {
      category: 'Best Practices',
      description:
        'Enforce that the package manager is declared in either `packageManager` or `devEngines.packageManager`.',
      recommended: false,
    },
    fixable: 'code',
    hasSuggestions: true,
    languages: ['json/json'],
    messages: {
      moveToDevEngines: 'Move the package manager declaration to `devEngines.packageManager`.',
      moveToPackageManager: 'Move the package manager declaration to `packageManager`.',
      preferDevEngines:
        'Declare the package manager in `devEngines.packageManager` instead of `packageManager`.',
      preferPackageManager:
        'Declare the package manager in `packageManager` instead of `devEngines.packageManager`.',
      removeDevEnginesPackageManager:
        'Remove `devEngines.packageManager`, since `packageManager` is already declared.',
      removePackageManager:
        'Remove `packageManager`, since `devEngines.packageManager` is already declared.',
    },
    schema: [
      {
        additionalProperties: false,
        properties: {
          prefer: {
            description: 'Specifies where the package manager should be declared.',
            enum: PREFER_VALUES,
            type: 'string',
          },
        },
        type: 'object',
      },
    ],
    type: 'suggestion',
  },
  name: 'consistent-package-manager-declaration',
});

export default rule;
