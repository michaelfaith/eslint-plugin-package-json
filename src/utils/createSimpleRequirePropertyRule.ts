import type { AST } from 'jsonc-eslint-parser';

import { createLegacyRule, type LegacyRuleModule } from '../createRule.ts';
import { isJSONStringLiteral } from './predicates/index.ts';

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
  rule: LegacyRuleModule;
  ruleName: string;
} => {
  const ruleName = `require-${propertyName}`;
  const propertyNames = new Set([propertyName, ...aliases]);
  // eslint-disable-next-line @typescript-eslint/no-deprecated
  const rule = createLegacyRule({
    create(context) {
      const enforceForPrivate = context.settings.packageJson?.enforceForPrivate;

      const ignorePrivate =
        context.options[0]?.ignorePrivate ??
        (typeof enforceForPrivate === 'boolean' ? !enforceForPrivate : ignorePrivateDefault);

      return {
        'Program > JSONExpressionStatement > JSONObjectExpression'(node: AST.JSONObjectExpression) {
          if (
            ignorePrivate &&
            node.properties.some(
              (property) =>
                isJSONStringLiteral(property.key) &&
                property.key.value === 'private' &&
                property.value.type === 'JSONLiteral' &&
                property.value.value === true,
            )
          ) {
            return;
          }

          if (
            node.properties.some(
              (property) =>
                isJSONStringLiteral(property.key) && propertyNames.has(property.key.value),
            )
          ) {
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
                    yield fixer.insertTextAfterRange(
                      [0, 1],
                      node.properties.length > 0 ? ',' : '\n',
                    );
                  },
            loc: { column: 0, line: 1 },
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
      schema:
        propertyName === 'private'
          ? []
          : [
              {
                additionalProperties: false,
                properties: {
                  ignorePrivate: {
                    default: ignorePrivateDefault,
                    description:
                      "Determines if this rule should be enforced when the package's `private` property is `true`.",
                    type: 'boolean',
                  },
                },
                type: 'object',
              },
            ],
      type: 'suggestion',
    },
    name: ruleName,
  });

  return {
    rule,
    ruleName,
  };
};
