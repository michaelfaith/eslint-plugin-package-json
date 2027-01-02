import type { ObjectNode } from '@humanwhocodes/momoa';

import { createRule, type JSONRuleModule } from '../createRule.ts';
import { fixRemoveNode } from '../utils/fixRemoveNode.ts';

const rule: JSONRuleModule = createRule({
  create(context) {
    const banList = Object.fromEntries(
      context.options[0].ban.map((entry) =>
        typeof entry === 'string' ? [entry, ''] : [entry.property, entry.message ?? ''],
      ),
    );

    return {
      'Document > Object'(node: ObjectNode) {
        for (const member of node.members) {
          /* v8 ignore next - strict JSON object keys are always strings */
          if (member.name.type !== 'String') {
            continue;
          }

          const propertyName = member.name.value;

          if (Object.hasOwn(banList, propertyName)) {
            const customMessage = banList[propertyName];

            context.report({
              data: {
                customMessage: customMessage ? `: ${customMessage}` : '',
                property: propertyName,
              },
              messageId: 'bannedProperty',
              node: member.name,
              suggest: [
                {
                  fix: fixRemoveNode(context, member),
                  messageId: 'removePropertySuggestion',
                },
              ],
            });
          }
        }
      },
    };
  },
  meta: {
    defaultOptions: [{ ban: [] }],
    docs: {
      category: 'Best Practices',
      description: 'Disallows specified top-level properties in package.json.',
      recommended: false,
    },
    hasSuggestions: true,
    messages: {
      bannedProperty: 'The `{{ property }}` property is not allowed{{ customMessage }}',
      removePropertySuggestion: 'Remove the property.',
    },
    schema: [
      {
        additionalProperties: false,
        properties: {
          ban: {
            description:
              'List of top-level properties to ban. Each entry can be a property name string or an object with a property name and an optional custom message.',
            items: {
              oneOf: [
                {
                  type: 'string',
                },
                {
                  additionalProperties: false,
                  properties: {
                    message: {
                      description: 'Custom message to append to the error report.',
                      type: 'string',
                    },
                    property: {
                      description: 'The top-level property name to ban.',
                      type: 'string',
                    },
                  },
                  required: ['property'],
                  type: 'object',
                },
              ],
            },
            type: 'array',
          },
        },
        type: 'object',
      },
    ],
    type: 'suggestion',
  },
  name: 'restrict-top-level-properties',
});

export default rule;
