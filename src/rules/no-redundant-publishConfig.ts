import type { ObjectNode } from '@humanwhocodes/momoa';

import { createRule, type JSONRuleModule } from '../createRule.ts';
import { findMemberWithName } from '../utils/findMemberWithName.ts';
import { fixRemoveNode } from '../utils/fixRemoveNode.ts';

const rule: JSONRuleModule = createRule({
  create(context) {
    return {
      'Document > Object': (node: ObjectNode) => {
        const nameProperty = findMemberWithName(node.members, 'name');
        const publishConfigProperty = findMemberWithName(node.members, 'publishConfig');

        if (
          nameProperty?.value.type !== 'String' ||
          !nameProperty.value.value ||
          publishConfigProperty?.value.type !== 'Object'
        ) {
          return;
        }

        if (nameProperty.value.value.startsWith('@')) {
          return;
        }

        const accessProperty = findMemberWithName(publishConfigProperty.value.members, 'access');

        if (!accessProperty) {
          return;
        }

        context.report({
          messageId: 'redundantAccess',
          node: accessProperty,
          suggest: [
            {
              fix: fixRemoveNode(context, accessProperty),
              messageId: 'removeAccess',
            },
          ],
        });
      },
    };
  },
  meta: {
    docs: {
      category: 'Best Practices',
      description: 'Warns when publishConfig.access is used in unscoped packages.',
      recommended: true,
    },
    hasSuggestions: true,
    messages: {
      redundantAccess:
        "'publishConfig.access' is redundant for unscoped packages - they are always public.",
      removeAccess: "Remove the redundant 'access' field.",
    },
    schema: [],
    type: 'suggestion',
  },
  name: 'no-redundant-publishConfig',
});

export default rule;
