import type { ObjectNode } from '@humanwhocodes/momoa';

import { createRule, type JSONRuleModule } from '../createRule.ts';
import { findMemberWithName } from '../utils/findMemberWithName.ts';
import { fixRemoveNode } from '../utils/fixRemoveNode.ts';
import { getNamedMembers } from '../utils/getNamedMembers.ts';

const rule: JSONRuleModule = createRule({
  create(context) {
    return {
      'Document > Object': (node: ObjectNode) => {
        const peerDependencies = new Set(
          getNamedMembers(findMemberWithName(node.members, 'peerDependencies')).map(
            (member) => member.name.value,
          ),
        );
        const peerDependenciesMeta = new Map(
          getNamedMembers(findMemberWithName(node.members, 'peerDependenciesMeta')).map(
            (member) => [member.name.value, member],
          ),
        );

        for (const [dependencyName, member] of peerDependenciesMeta) {
          if (!peerDependencies.has(dependencyName)) {
            context.report({
              data: { dependencyName },
              messageId: 'unnecessaryPeerDependency',
              node: member,
              suggest: [
                {
                  fix: fixRemoveNode(context, member),
                  messageId: 'removePeerDependencyMeta',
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
      category: 'Best Practices',
      description:
        "Enforces that any dependencies declared in `peerDependenciesMeta` are also defined in the package's `peerDependencies`.",
      recommended: true,
    },
    hasSuggestions: true,
    messages: {
      removePeerDependencyMeta: 'Remove from `peerDependenciesMeta`.',
      unnecessaryPeerDependency:
        "Dependency '{{ dependencyName }}' is declared in `peerDependenciesMeta` but not in `peerDependencies`.",
    },
    schema: [],
    type: 'problem',
  },
  name: 'valid-peerDependenciesMeta-relationship',
});

export default rule;
