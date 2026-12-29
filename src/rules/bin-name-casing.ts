import type { ObjectNode } from '@humanwhocodes/momoa';
import { kebabCase } from 'change-case';

import { createRule, type JSONRuleModule } from '../createRule.ts';
import { findMemberWithName, type MemberWithSpecificName } from '../utils/findMemberWithName.ts';

const rule: JSONRuleModule = createRule({
  create(context) {
    return {
      'Document > Object': (node: ObjectNode) => {
        const bin = findMemberWithName(node.members, 'bin')?.value;
        if (bin?.type !== 'Object') {
          return;
        }

        const commands = bin.members.filter(
          (member): member is MemberWithSpecificName<string> => member.name.type === 'String',
        );
        for (const { name } of commands) {
          const kebabCaseName = kebabCase(name.value);
          if (kebabCaseName !== name.value) {
            context.report({
              data: {
                property: name.value,
              },
              messageId: 'invalidCase',
              node: name,
              suggest: [
                {
                  data: {
                    property: name.value,
                  },
                  fix: (fixer) => {
                    return fixer.replaceText(name, JSON.stringify(kebabCaseName));
                  },
                  messageId: 'convertToKebabCase',
                },
              ],
            });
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
