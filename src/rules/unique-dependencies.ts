import type { ElementNode, MemberNode, ObjectNode, StringNode } from '@humanwhocodes/momoa';

import { createRule, type JSONRuleModule } from '../createRule.ts';
import { findMemberWithName } from '../utils/findMemberWithName.ts';
import { fixRemoveNode } from '../utils/fixRemoveNode.ts';

const dependencyPropertyNames = [
  'bundledDependencies',
  'bundleDependencies',
  'dependencies',
  'devDependencies',
  'optionalDependencies',
  'overrides',
  'peerDependencies',
] as const;

type CrossGroupDependencyName = 'dependencies' | 'devDependencies' | 'peerDependencies';

type NamedMember = MemberNode & {
  name: StringNode;
};
type StringElement = ElementNode & {
  value: StringNode;
};

const getNamedMembers = (members: MemberNode[]): NamedMember[] =>
  members.filter((member): member is NamedMember => member.name.type === 'String');

const rule: JSONRuleModule = createRule({
  create(context) {
    const dependenciesCache: Record<CrossGroupDependencyName, NamedMember[]> = {
      dependencies: [],
      devDependencies: [],
      peerDependencies: [],
    };
    const trackForCrossGroupUniqueness: CrossGroupDependencyName[] = Object.keys(
      dependenciesCache,
    ) as CrossGroupDependencyName[];
    const optionalPeerDependencyNames = new Set<string>();

    function checkArray(elements: ElementNode[]) {
      const seen = new Set<string>();

      for (const element of elements
        .filter((elementNode): elementNode is StringElement => elementNode.value.type === 'String')
        .reverse()) {
        if (seen.has(element.value.value)) {
          context.report({
            messageId: 'overridden',
            node: element.value,
            suggest: [
              {
                fix: fixRemoveNode(context, element),
                messageId: 'remove',
              },
            ],
          });
        } else {
          seen.add(element.value.value);
        }
      }
    }

    function checkObject(members: NamedMember[]) {
      const seen = new Set<string>();

      for (const member of [...members].reverse()) {
        if (seen.has(member.name.value)) {
          context.report({
            messageId: 'overridden',
            node: member.name,
            suggest: [
              {
                fix: fixRemoveNode(context, member),
                messageId: 'remove',
              },
            ],
          });
        } else {
          seen.add(member.name.value);
        }
      }
    }

    return {
      'Document > Object': (node: ObjectNode) => {
        const peerDependenciesMeta = findMemberWithName(node.members, 'peerDependenciesMeta');

        if (peerDependenciesMeta?.value.type === 'Object') {
          for (const peerDependencyMeta of getNamedMembers(peerDependenciesMeta.value.members)) {
            if (peerDependencyMeta.value.type !== 'Object') {
              continue;
            }

            const optionalMeta = findMemberWithName(peerDependencyMeta.value.members, 'optional');

            if (optionalMeta?.value.type === 'Boolean' && optionalMeta.value.value) {
              optionalPeerDependencyNames.add(peerDependencyMeta.name.value);
            }
          }
        }

        for (const dependencyPropertyName of dependencyPropertyNames) {
          const property = findMemberWithName(node.members, dependencyPropertyName);

          if (!property) {
            continue;
          }

          if (property.value.type === 'Array') {
            checkArray(property.value.elements);
          } else if (property.value.type === 'Object') {
            const members = getNamedMembers(property.value.members);
            checkObject(members);

            if (
              trackForCrossGroupUniqueness.includes(
                dependencyPropertyName as CrossGroupDependencyName,
              )
            ) {
              dependenciesCache[dependencyPropertyName as CrossGroupDependencyName] = members;
            }
          }
        }

        // Check our cached elements from `dependencies`, `devDependencies` and `peerDependencies`
        // If any dependencies listed as dev or peer deps, are also in `dependencies`, then those should be flagged as redundant.
        // Optional peer dependencies are exempt: declaring one alongside a `dependencies` fallback is
        // the "peers with defaults" pattern, where both entries are intentional.
        const dependencyNames = new Set(
          dependenciesCache.dependencies.map((member) => member.name.value),
        );
        if (!dependencyNames.size) {
          return;
        }

        for (const dependencyType of ['devDependencies', 'peerDependencies'] as const) {
          for (const otherDependency of dependenciesCache[dependencyType]) {
            const dependencyName = otherDependency.name.value;

            if (
              dependencyNames.has(dependencyName) &&
              !(
                dependencyType === 'peerDependencies' &&
                optionalPeerDependencyNames.has(dependencyName)
              )
            ) {
              context.report({
                messageId: 'crossGroupDuplicate',
                node: otherDependency,
                suggest: [
                  {
                    fix: fixRemoveNode(context, otherDependency),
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
