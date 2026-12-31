import type { ObjectNode, ValueNode } from '@humanwhocodes/momoa';
import type { Result } from 'package-json-validator';

import { createRule, type JSONRuleModule } from '../createRule.ts';
import { findMemberWithName } from './findMemberWithName.ts';
import { hasStringName } from './predicates/index.ts';

// TODO: move this type upstream to `package-json-validator`
export type ValidationFunction = (value: unknown) => Result;

export interface CreateValidPropertyRuleOptions {
  /** Alternative spellings of the property that should also be validated */
  aliases?: string[];

  /**
   * Whether the rule should be included in the recommended config.
   * Defaults to `true`.  Set this to `false` for rules added in a minor release,
   * since adding a rule to the recommended config is a breaking change.
   */
  isRecommended?: boolean;
}

/**
 * Get the value nodes of an object, in the order that its properties have once it's parsed.
 * That's the order the validators' indexes refer to, and it can differ from the source order:
 * integer-like keys come first, and a repeated key only appears once, with its last value.
 * Building an object from the members applies those same rules to the nodes.
 */
const getValuesInParsedOrder = (node: ObjectNode): ValueNode[] =>
  Object.values(
    Object.fromEntries(
      node.members.filter(hasStringName).map(({ name, value }) => [name.value, value]),
    ),
  );

/**
 * Given a top-level property name, and a validation function, create a rule that validates the property using the validation function.
 * These rules are included in the recommended config, unless `isRecommended` is `false`.
 * Note: this will only create a basic validation rule, with no options.  If you need
 * to create a more complex rule, create it in its own file.
 */
export const createSimpleValidPropertyRule = (
  propertyName: string,
  validationFunction: ValidationFunction,
  { aliases = [], isRecommended = true }: CreateValidPropertyRuleOptions = {},
): {
  rule: JSONRuleModule;
  ruleName: string;
} => {
  const ruleName = `valid-${propertyName}`;

  const propertyNames = [propertyName, ...aliases];
  const rule: JSONRuleModule = createRule({
    create(context) {
      const reportIssues = (result: Result, node: ValueNode) => {
        // Early return if there are no errors
        if (result.errorMessages.length === 0) {
          return;
        }

        if (result.issues.length) {
          for (const issue of result.issues) {
            context.report({
              data: {
                error: issue.message,
              },
              messageId: 'validationError',
              node,
            });
          }
        }

        const childrenWithIssues = result.childResults.filter(
          (childResult) => childResult.errorMessages.length,
        );
        // If the value is an object, and has child results with issues, then report those too
        if (node.type === 'Object' && childrenWithIssues.length) {
          const childNodes = getValuesInParsedOrder(node);
          for (const childResult of childrenWithIssues) {
            reportIssues(childResult, childNodes[childResult.index]);
          }
        }
        // If the value is an array, and has child results with issues, then report those too
        else if (node.type === 'Array' && childrenWithIssues.length) {
          for (const childResult of childrenWithIssues) {
            const childNode = node.elements[childResult.index];
            reportIssues(childResult, childNode.value);
          }
        }
      };

      return {
        'Document > Object': (node: ObjectNode) => {
          for (const name of propertyNames) {
            const valueNode = findMemberWithName(node.members, name)?.value;
            if (valueNode) {
              const value: unknown = JSON.parse(context.sourceCode.getText(valueNode));

              reportIssues(validationFunction(value), valueNode);
            }
          }
        },
      };
    },
    meta: {
      docs: {
        category: 'Best Practices',
        description: `Enforce that the \`${propertyName}\` property${aliases.length ? ` (or its alias ${aliases.map((alias) => `\`${alias}\``).join(', ')})` : ''} is valid.`,
        recommended: isRecommended,
        ruleGroup: 'valid-properties',
      },
      messages: {
        validationError: `Invalid ${propertyName}: {{ error }}`,
      },
      schema: [],
      type: 'problem',
    },
    name: ruleName,
  });

  return {
    rule,
    ruleName,
  };
};
