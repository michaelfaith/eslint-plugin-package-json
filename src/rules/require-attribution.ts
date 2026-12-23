import { fixRemoveObjectProperty } from 'eslint-fix-utils';
import type * as ESTree from 'estree';
import type { AST } from 'jsonc-eslint-parser';

import { createLegacyRule } from '../createRule.ts';

// eslint-disable-next-line @typescript-eslint/no-deprecated
const rule = createLegacyRule({
  create(context) {
    const preferContributorsOnly = context.options[0]?.preferContributorsOnly ?? false;
    const ignorePrivate = context.options[0]?.ignorePrivate ?? true;
    let authorPropertyNode: AST.JSONProperty | undefined;
    let contributorsPropertyNode: AST.JSONProperty | undefined;
    let isPrivatePackage = false;

    return {
      'Program > JSONExpressionStatement > JSONObjectExpression > JSONProperty[key.value=author]'(
        node: AST.JSONProperty,
      ) {
        authorPropertyNode = node;
      },
      'Program > JSONExpressionStatement > JSONObjectExpression > JSONProperty[key.value=contributors]'(
        node: AST.JSONProperty,
      ) {
        contributorsPropertyNode = node;

        // Ensure that there's at least one contributor.
        const contributorsValue = node.value;
        if (
          contributorsValue.type !== 'JSONArrayExpression' ||
          contributorsValue.elements.every((element) => !element)
        ) {
          context.report({
            messageId: 'noContributors',
            node,
          });
        }
      },
      'Program > JSONExpressionStatement > JSONObjectExpression > JSONProperty[key.value=private]'(
        node: AST.JSONProperty,
      ) {
        if (node.value.type === 'JSONLiteral' && node.value.value === true) {
          isPrivatePackage = true;
        }
      },
      'Program:exit'() {
        if (ignorePrivate && isPrivatePackage) {
          return;
        }

        if (preferContributorsOnly) {
          if (authorPropertyNode) {
            context.report({
              messageId: 'contributorsOnly',
              node: authorPropertyNode,
              suggest: [
                {
                  fix: fixRemoveObjectProperty(
                    context,
                    authorPropertyNode as unknown as ESTree.Property,
                  ),
                  messageId: 'removeAuthor',
                },
              ],
            });
          }
          if (!contributorsPropertyNode) {
            context.report({
              loc: { column: 0, line: 1 },
              messageId: 'missingContributor',
            });
          }
        } else {
          if (!authorPropertyNode && !contributorsPropertyNode) {
            context.report({
              loc: { column: 0, line: 1 },
              messageId: 'missing',
            });
          }
        }
      },
    };
  },
  meta: {
    defaultOptions: [{ ignorePrivate: true, preferContributorsOnly: false }],
    docs: {
      category: 'Best Practices',
      description:
        'Ensures that proper attribution is included, requiring that either `author` or `contributors` is defined, and that if `contributors` is present, it should include at least one contributor.',
      recommended: true,
    },
    hasSuggestions: true,
    messages: {
      contributorsOnly: 'Only `contributors` should be defined for attribution.',
      missing:
        'Property attribution is required. Either `author` or `contributors` should be defined.',
      missingContributor: 'Property attribution is required. `contributors` should be defined.',
      noContributors: 'At least one contributor should be defined.',
      removeAuthor: 'Remove `author`.',
    },
    schema: [
      {
        additionalProperties: false,
        properties: {
          ignorePrivate: {
            description: 'Skip attribution requirements for packages with `"private": true`.',
            type: 'boolean',
          },
          preferContributorsOnly: {
            description:
              'Require that only `contributors` is present, and `author` is not defined.',
            type: 'boolean',
          },
        },
        type: 'object',
      },
    ],
    type: 'suggestion',
  },
  name: 'require-attribution',
});

export default rule;
