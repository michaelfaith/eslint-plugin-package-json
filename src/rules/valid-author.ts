import type { ObjectNode, ValueNode } from '@humanwhocodes/momoa';
import type { Rule } from 'eslint';
import { type Result, validateAuthor } from 'package-json-validator';

import { createRule, type JSONRuleModule } from '../createRule.ts';
import { findMemberWithName } from '../utils/findMemberWithName.ts';
import { getMembersInParsedOrder } from '../utils/getMembersInParsedOrder.ts';
import { getGitAuthor } from '../utils/git/index.ts';

const rule: JSONRuleModule = createRule({
  create(context) {
    const createFixer = (propertyName: string, node: ValueNode): Rule.ReportFixer | undefined => {
      const author = getGitAuthor();
      if (!author) {
        return undefined;
      }
      let mergedAuthor = author;
      const originalValue: unknown = JSON.parse(context.sourceCode.getText(node));
      if (originalValue && typeof originalValue === 'object' && !Array.isArray(originalValue)) {
        mergedAuthor = { name: author.name, ...originalValue };
      }

      switch (propertyName) {
        case 'author':
          return (fixer) =>
            fixer.replaceText(node, JSON.stringify(mergedAuthor, null, 2).split('\n').join('\n  '));
        case 'email':
          // There's no email if git's `user.email` is set to an empty string
          return author.email
            ? (fixer) => fixer.replaceText(node, JSON.stringify(author.email))
            : undefined;
        case 'name':
          return (fixer) => fixer.replaceText(node, JSON.stringify(author.name));
        default:
          return undefined;
      }
    };

    const reportIssues = (result: Result, node: ValueNode, propertyName: string) => {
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
            fix: createFixer(propertyName, node),
            messageId: 'validationError',
            node,
          });
        }
      }

      const childrenWithIssues = result.childResults.filter(
        (childResult) => childResult.errorMessages.length,
      );
      if (node.type !== 'Object' || !childrenWithIssues.length) {
        return;
      }

      // If the value is an object, and has child results with issues, then report those too
      const members = getMembersInParsedOrder(node);
      for (const childResult of childrenWithIssues) {
        const childMember = members[childResult.index];
        reportIssues(childResult, childMember.value, childMember.name.value);
      }
    };

    return {
      'Document > Object': (node: ObjectNode) => {
        const valueNode = findMemberWithName(node.members, 'author')?.value;
        if (!valueNode) {
          return;
        }

        const value: unknown = JSON.parse(context.sourceCode.getText(valueNode));

        const result = validateAuthor(value);
        reportIssues(result, valueNode, 'author');
      },
    };
  },
  meta: {
    docs: {
      category: 'Best Practices',
      description: 'Enforce that the `author` property is valid.',
      recommended: true,
      ruleGroup: 'valid-properties',
    },
    fixable: 'code',
    messages: {
      validationError: `Invalid author: {{ error }}`,
    },
    schema: [],
    type: 'problem',
  },
  name: 'valid-author',
});

export default rule;
