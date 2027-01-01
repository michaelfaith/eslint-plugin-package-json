import type { MemberNode, ObjectNode } from '@humanwhocodes/momoa';

import { createRule, type JSONRuleModule } from '../createRule.ts';
import { findMemberWithName } from '../utils/findMemberWithName.ts';
import { hasStringName } from '../utils/predicates/index.ts';

const getNamedMembers = (node?: MemberNode) =>
  node?.value.type === 'Object' ? node.value.members.filter(hasStringName) : [];

const rule: JSONRuleModule = createRule({
  create(context) {
    return {
      'Document > Object': (node: ObjectNode) => {
        const devDependenciesNode = findMemberWithName(node.members, 'devDependencies');
        const devDependenciesObjectNode =
          devDependenciesNode?.value.type === 'Object' ? devDependenciesNode.value : undefined;

        const dependencyNames = new Set(
          getNamedMembers(findMemberWithName(node.members, 'dependencies')).map(
            (member) => member.name.value,
          ),
        );
        const devDependencyNames = new Set(
          getNamedMembers(devDependenciesNode).map((member) => member.name.value),
        );
        const optionalPeerDependencyNames = new Set(
          getNamedMembers(findMemberWithName(node.members, 'peerDependenciesMeta'))
            .filter((member) =>
              getNamedMembers(member).some(
                (property) =>
                  property.name.value === 'optional' &&
                  property.value.type === 'Boolean' &&
                  property.value.value,
              ),
            )
            .map((member) => member.name.value),
        );

        const peerDependencyMap: Record<string, MemberNode> = {};
        for (const member of getNamedMembers(
          findMemberWithName(node.members, 'peerDependencies'),
        )) {
          peerDependencyMap[member.name.value] = member;
        }

        for (const [peerDependencyName, peerDependencyNode] of Object.entries(peerDependencyMap)) {
          // Check that every peer dependency name is accounted for in the devDependencies
          // If the peer dependency is optional, also check against the dependencies,
          // since optional peer dependencies can be satisfied by either a dependency or a devDependency.
          if (
            devDependencyNames.has(peerDependencyName) ||
            (optionalPeerDependencyNames.has(peerDependencyName) &&
              dependencyNames.has(peerDependencyName))
          ) {
            continue;
          }

          // If not, report on the peer dependency node, and suggest that it be added to devDependencies
          const peerDependencyValue = peerDependencyNode.value;
          context.report({
            data: {
              name: peerDependencyName,
            },
            messageId: 'devDependencyNotDefined',
            node: peerDependencyNode,
            suggest:
              devDependenciesObjectNode && peerDependencyValue.type === 'String'
                ? [
                    {
                      data: {
                        name: peerDependencyName,
                      },
                      fix: (fixer) => {
                        const currentDevDependencies = JSON.parse(
                          context.sourceCode.getText(devDependenciesObjectNode),
                        ) as Record<string, string>;
                        const updatedDevDependencies = {
                          ...currentDevDependencies,
                          [peerDependencyName]: peerDependencyValue.value,
                        };
                        const sortedDevDependencies = Object.fromEntries(
                          Object.entries(updatedDevDependencies).sort(
                            // eslint-disable-next-line unicorn/prefer-simple-sort-comparator
                            (a, b) => (a[0] > b[0] ? 1 : -1),
                          ),
                        );
                        return fixer.replaceText(
                          devDependenciesObjectNode,
                          JSON.stringify(sortedDevDependencies, null, 2).split('\n').join('\n  '), // nest indents,
                        );
                      },
                      messageId: 'addToDevDependencies',
                    },
                  ]
                : [],
          });
        }
      },
    };
  },
  meta: {
    docs: {
      description: 'Requires that all peer dependencies are also declared as dev dependencies',
      recommended: true,
    },
    hasSuggestions: true,
    messages: {
      addToDevDependencies: 'Add "{{ name }}" to `devDependencies`',
      devDependencyNotDefined:
        'Peer dependency "{{ name }}" is not also declared in `devDependencies`.',
    },
    schema: [],
    type: 'problem',
  },
  name: 'specify-peers-locally',
});

export default rule;
