import type { AST } from 'jsonc-eslint-parser';

import { createLegacyRule } from '../createRule.ts';
import { isJSONStringLiteral } from '../utils/predicates/index.ts';

// eslint-disable-next-line @typescript-eslint/no-deprecated
const rule = createLegacyRule({
  create(context) {
    const dependencyNames = new Set<string>();
    const devDependencyNames = new Set<string>();
    const optionalPeerDependencyNames = new Set<string>();
    let devDependenciesObjectNode: AST.JSONObjectExpression | undefined;
    const peerDependencyMap: Record<string, AST.JSONProperty> = {};

    return {
      'Program > JSONExpressionStatement > JSONObjectExpression > JSONProperty[key.type=JSONLiteral][value.type=JSONObjectExpression][key.value=dependencies]'(
        node: AST.JSONProperty & {
          value: AST.JSONObjectExpression;
        },
      ) {
        for (const dependencyPropertyNode of node.value.properties) {
          const dependencyKey = dependencyPropertyNode.key;
          if (isJSONStringLiteral(dependencyKey)) {
            dependencyNames.add(dependencyKey.value);
          }
        }
      },
      'Program > JSONExpressionStatement > JSONObjectExpression > JSONProperty[key.type=JSONLiteral][value.type=JSONObjectExpression][key.value=devDependencies]'(
        node: AST.JSONProperty & {
          value: AST.JSONObjectExpression;
        },
      ) {
        devDependenciesObjectNode = node.value;
        for (const devDependencyPropertyNode of node.value.properties) {
          const dependencyKey = devDependencyPropertyNode.key;
          if (isJSONStringLiteral(dependencyKey)) {
            devDependencyNames.add(dependencyKey.value);
          }
        }
      },
      'Program > JSONExpressionStatement > JSONObjectExpression > JSONProperty[key.type=JSONLiteral][value.type=JSONObjectExpression][key.value=peerDependencies]'(
        node: AST.JSONProperty & {
          value: AST.JSONObjectExpression;
        },
      ) {
        for (const peerDependencyPropertyNode of node.value.properties) {
          const dependencyKey = peerDependencyPropertyNode.key;
          if (isJSONStringLiteral(dependencyKey)) {
            peerDependencyMap[dependencyKey.value] = peerDependencyPropertyNode;
          }
        }
      },
      'Program > JSONExpressionStatement > JSONObjectExpression > JSONProperty[key.type=JSONLiteral][value.type=JSONObjectExpression][key.value=peerDependenciesMeta]'(
        node: AST.JSONProperty & {
          value: AST.JSONObjectExpression;
        },
      ) {
        for (const peerDependencyMetaNode of node.value.properties) {
          const peerDependencyKey = peerDependencyMetaNode.key;
          const peerDependencyMeta = peerDependencyMetaNode.value;
          if (
            !isJSONStringLiteral(peerDependencyKey) ||
            peerDependencyMeta.type !== 'JSONObjectExpression'
          ) {
            continue;
          }

          if (
            peerDependencyMeta.properties.some(
              (property) =>
                isJSONStringLiteral(property.key) &&
                property.key.value === 'optional' &&
                property.value.type === 'JSONLiteral' &&
                property.value.value === true,
            )
          ) {
            optionalPeerDependencyNames.add(peerDependencyKey.value);
          }
        }
      },
      'Program:exit'() {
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
              devDependenciesObjectNode && isJSONStringLiteral(peerDependencyValue)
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
