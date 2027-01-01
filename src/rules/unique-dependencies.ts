import type { ElementNode, MemberNode, ObjectNode, ValueNode } from '@humanwhocodes/momoa';

import { createRule, type JSONRuleModule } from '../createRule.ts';
import { findMemberWithName } from '../utils/findMemberWithName.ts';
import { fixRemoveNode } from '../utils/fixRemoveNode.ts';
import { hasStringName } from '../utils/predicates/index.ts';

const dependencyPropertyNames = [
  'bundledDependencies',
  'bundleDependencies',
  'dependencies',
  'devDependencies',
  'optionalDependencies',
  'overrides',
  'peerDependencies',
];

const getNamedMembers = (node: undefined | ValueNode) =>
  node?.type === 'Object' ? node.members.filter(hasStringName) : [];

const rule: JSONRuleModule = createRule({
  create(context) {
    function checkForOverridden<Node extends ElementNode | MemberNode>(
      nodes: Node[],
      getNameNode: (node: Node) => MemberNode['name'] | ValueNode,
    ) {
      const seen = new Set<string>();

      for (const node of nodes.toReversed()) {
        const nameNode = getNameNode(node);
        if (nameNode.type !== 'String') {
          continue;
        }

        if (seen.has(nameNode.value)) {
          context.report({
            messageId: 'overridden',
            node: nameNode,
            suggest: [
              {
                fix: fixRemoveNode(context, node),
                messageId: 'remove',
              },
            ],
          });
        } else {
          seen.add(nameNode.value);
        }
      }
    }

    return {
      'Document > Object': (node: ObjectNode) => {
        for (const propertyName of dependencyPropertyNames) {
          const value = findMemberWithName(node.members, propertyName)?.value;
          if (value?.type === 'Array') {
            checkForOverridden(value.elements, (element) => element.value);
          } else if (value?.type === 'Object') {
            checkForOverridden(value.members, (member) => member.name);
          }
        }

        // If any dependencies listed as dev or peer deps, are also in `dependencies`, then those should be flagged as redundant.
        // Optional peer dependencies are exempt: declaring one alongside a `dependencies` fallback is
        // the "peers with defaults" pattern, where both entries are intentional.
        const dependencyNames = new Set(
          getNamedMembers(findMemberWithName(node.members, 'dependencies')?.value).map(
            (member) => member.name.value,
          ),
        );
        if (!dependencyNames.size) {
          return;
        }

        const optionalPeerDependencyNames = new Set<string>();
        for (const { name, value } of getNamedMembers(
          findMemberWithName(node.members, 'peerDependenciesMeta')?.value,
        )) {
          if (value.type !== 'Object') {
            continue;
          }

          const optional = findMemberWithName(value.members, 'optional')?.value;
          if (optional?.type === 'Boolean' && optional.value) {
            optionalPeerDependencyNames.add(name.value);
          }
        }

        for (const dependencyType of ['devDependencies', 'peerDependencies']) {
          for (const member of getNamedMembers(
            findMemberWithName(node.members, dependencyType)?.value,
          )) {
            if (
              dependencyNames.has(member.name.value) &&
              !(
                dependencyType === 'peerDependencies' &&
                optionalPeerDependencyNames.has(member.name.value)
              )
            ) {
              context.report({
                messageId: 'crossGroupDuplicate',
                node: member,
                suggest: [
                  {
                    fix: fixRemoveNode(context, member),
                    messageId: 'remove',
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
      category: 'Best Practices',
      description:
        "Checks a dependency isn't specified more than once (i.e. in `dependencies` and `devDependencies`)",
      recommended: true,
    },
    hasSuggestions: true,
    messages: {
      crossGroupDuplicate: 'Dependency is also declared in "dependencies" and is redundant',
      overridden: 'Dependency is overridden by a duplicate entry later on',
      remove: 'Remove this redundant dependency',
    },
    schema: [],
    type: 'suggestion',
  },
  name: 'unique-dependencies',
});

export default rule;
