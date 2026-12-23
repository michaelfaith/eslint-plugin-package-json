import { kebabCase } from 'change-case';
import type { AST } from 'jsonc-eslint-parser';

import { createLegacyRule } from '../createRule.ts';

// eslint-disable-next-line @typescript-eslint/no-deprecated
const rule = createLegacyRule({
  create(context) {
    return {
      'Program > JSONExpressionStatement > JSONObjectExpression > JSONProperty[key.value=bin]'(
        node: AST.JSONProperty,
      ) {
        if (node.value.type === 'JSONObjectExpression') {
          for (const property of node.value.properties) {
            const key = property.key as AST.JSONStringLiteral;
            const kebabCaseKey = kebabCase(key.value);
            if (kebabCaseKey !== key.value) {
              context.report({
                data: {
                  property: key.value,
                },
                messageId: 'invalidCase',
                node: key,
                suggest: [
                  {
                    data: {
                      property: key.value,
                    },
                    fix: (fixer) => {
                      return fixer.replaceText(key, JSON.stringify(kebabCaseKey));
                    },
                    messageId: 'convertToKebabCase',
                  },
                ],
              });
            }
          }
        }
      },
    };
  },
  meta: {
    docs: {
      category: 'Stylistic',
      description: 'Enforce that names for bin properties are in kebab case.',
    },
    hasSuggestions: true,
    messages: {
      convertToKebabCase: 'Convert {{ property }} to kebab case.',
      invalidCase: 'Command name {{ property }} should be in kebab case.',
    },
    schema: [],
    type: 'suggestion',
  },
  name: 'bin-name-casing',
});

export default rule;
