import type { ObjectNode } from '@humanwhocodes/momoa';

import { createRule, type JSONRuleModule } from '../createRule.ts';
import { findMemberWithName } from './findMemberWithName.ts';

export interface CreateRequirePropertyRuleOptions {
  /** Alternative spellings of the property that also satisfy the requirement */
  aliases?: string[];

  /**
   * The category for this rule.
   */
  category?: string;

  /** The value to use when fixing a violation when this property is missing */
  fixValue?: unknown;

  /**
   * The default value of `ignorePrivate` rule option.
   */
  ignorePrivateDefault?: boolean;

  /**
   * Whether the rule should be included in the recommended config.
   */
  isRecommended?: boolean;
}

/**
 * Given a top-level property name, create a rule that requires that property to be present.
 * Optionally, include it in the recommended config.
 * Note: this will only create a basic require rule, with no options.  If you need
 * to create a more complex rule, create it in its own file.
 */
export const createSimpleRequirePropertyRule = (
  propertyName: string,
  {
    aliases = [],
    category,
    fixValue,
    ignorePrivateDefault = false,
    isRecommended,
  }: CreateRequirePropertyRuleOptions = {},
): {
  rule: JSONRuleModule;
  ruleName: string;
} => {
  const ruleName = `require-${propertyName}`;
  const propertyNames = [propertyName, ...aliases];
  const optionsSchema = {
    additionalProperties: false,
    properties: {
      ignorePrivate: {
        // This can't move to `defaultOptions`, because it would override `enforceForPrivate`
        default: ignorePrivateDefault,
        description:
          "Determines if this rule should be enforced when the package's `private` property is `true`.",
        type: 'boolean',
      },
    },
    type: 'object',
  } as const;
  // The type arguments are needed because TypeScript can't infer them from a conditional schema
  const rule: JSONRuleModule = createRule<'missing', [] | [typeof optionsSchema]>({
    create(context) {
      const enforceForPrivate = context.settings.packageJson?.enforceForPrivate;

      const ignorePrivate =
        context.options[0]?.ignorePrivate ??
        (typeof enforceForPrivate === 'boolean' ? !enforceForPrivate : ignorePrivateDefault);

      return {
        'Document > Object': (node: ObjectNode) => {
          const privateValue = findMemberWithName(node.members, 'private')?.value;
          if (ignorePrivate && privateValue?.type === 'Boolean' && privateValue.value) {
            return;
          }

          if (propertyNames.some((name) => findMemberWithName(node.members, name))) {
            return;
          }

          const resolvedValue: unknown =
            // eslint-disable-next-line @typescript-eslint/no-unsafe-call
            typeof fixValue === 'function' ? fixValue() : fixValue;
          context.report({
            data: { property: propertyName },
            fix:
              resolvedValue === undefined
                ? undefined
                : function* (fixer) {
                    yield fixer.insertTextAfterRange(
                      [0, 1],
                      `\n  "${propertyName}": ${JSON.stringify(resolvedValue, null, 2).split('\n').join('\n  ')}`,
                    );
                    yield fixer.insertTextAfterRange([0, 1], node.members.length > 0 ? ',' : '\n');
                  },
            loc: { column: 1, line: 1 },
            messageId: 'missing',
          });
        },
      };
    },
    meta: {
      docs: {
        category,
        description: `Requires the \`${propertyName}\` property${aliases.length ? ` (or its alias ${aliases.map((alias) => `\`${alias}\``).join(', ')})` : ''} to be present.`,
        recommended: isRecommended,
        ruleGroup: 'require-properties',
      },
      fixable: fixValue === undefined ? undefined : 'code',
      messages: {
        missing: "Property '{{property}}' is required.",
      },
      schema: propertyName === 'private' ? [] : [optionsSchema],
      type: 'suggestion',
    },
    name: ruleName,
  });

  return {
    rule,
    ruleName,
  };
};
