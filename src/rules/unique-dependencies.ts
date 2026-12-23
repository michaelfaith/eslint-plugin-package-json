import { fixRemoveArrayElement, fixRemoveObjectProperty } from 'eslint-fix-utils';
import type * as ESTree from 'estree';
import type { AST } from 'jsonc-eslint-parser';

import { createLegacyRule } from '../createRule.ts';
import { isJSONStringLiteral, isNotNullish } from '../utils/predicates/index.ts';

const dependencyPropertyNames = new Set([
  'bundledDependencies',
  'bundleDependencies',
  'dependencies',
  'devDependencies',
  'optionalDependencies',
  'overrides',
  'peerDependencies',
]);

// eslint-disable-next-line @typescript-eslint/no-deprecated
const rule = createLegacyRule({
  create(context) {
    const dependenciesCache: Record<string, AST.JSONProperty[]> = {
      dependencies: [],
      devDependencies: [],
      peerDependencies: [],
    };
    const trackForCrossGroupUniqueness = Object.keys(dependenciesCache);
    const optionalPeerDependencyNames = new Set<string>();

    function check(
      elements: (AST.JSONNode | null)[],
      getNodeToRemove: (element: AST.JSONNode) => AST.JSONNode,
    ) {
      const seen = new Set();

      for (const element of elements.filter(isNotNullish).filter(isJSONStringLiteral).reverse()) {
        if (seen.has(element.value)) {
          report(element);
        } else {
          seen.add(element.value);
        }
      }

      function report(node: AST.JSONNode) {
        const removal = getNodeToRemove(node);
        context.report({
          messageId: 'overridden',
          node,
          suggest: [
            {
              fix:
                removal.type === 'JSONProperty'
                  ? fixRemoveObjectProperty(context, removal as unknown as ESTree.Property)
                  : fixRemoveArrayElement(
                      context,
                      removal as unknown as ESTree.Expression,
                      elements as unknown as ESTree.ArrayExpression,
                    ),
              messageId: 'remove',
            },
          ],
        });
      }
    }

    return {
      'Program > JSONExpressionStatement > JSONObjectExpression > JSONProperty[key.type=JSONLiteral]'(
        node: AST.JSONProperty & {
          key: AST.JSONStringLiteral;
        },
      ) {
        if (!dependencyPropertyNames.has(node.key.value)) {
          return;
        }

        const nodeValueType = node.value.type;
        if (nodeValueType === 'JSONArrayExpression') {
          check(node.value.elements, (element) => element);
        }
        if (nodeValueType !== 'JSONObjectExpression') {
          return;
        }

        check(
          node.value.properties.map((property) => property.key),
          // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
          (property) => property.parent!,
        );
        if (trackForCrossGroupUniqueness.includes(node.key.value)) {
          dependenciesCache[node.key.value] = node.value.properties;
        }
      },
      'Program > JSONExpressionStatement > JSONObjectExpression > JSONProperty[key.type=JSONLiteral][value.type=JSONObjectExpression][key.value=peerDependenciesMeta]'(
        node: AST.JSONProperty & {
          value: AST.JSONObjectExpression;
        },
      ) {
        for (const peerDependencyMeta of node.value.properties) {
          if (!isJSONStringLiteral(peerDependencyMeta.key)) {
            continue;
          }

          const metaValue = peerDependencyMeta.value;
          if (metaValue.type !== 'JSONObjectExpression') {
            continue;
          }

          const optionalMeta = metaValue.properties.find(
            (property) => isJSONStringLiteral(property.key) && property.key.value === 'optional',
          );
          if (optionalMeta?.value.type === 'JSONLiteral' && optionalMeta.value.value === true) {
            optionalPeerDependencyNames.add(peerDependencyMeta.key.value);
          }
        }
      },
      'Program:exit'() {
        // Check our cached elements from `dependencies`, `devDependencies` and `peerDependencies`
        // If any dependencies listed as dev or peer deps, are also in `dependencies`, then those should be flagged as redundant.
        // Optional peer dependencies are exempt: declaring one alongside a `dependencies` fallback is
        // the "peers with defaults" pattern, where both entries are intentional.
        const dependencyNames = new Set(
          dependenciesCache.dependencies
            .map((node) => node.key)
            .filter(isJSONStringLiteral)
            .map((dependencyNameNode) => dependencyNameNode.value),
        );
        if (!dependencyNames.size) {
          return;
        }

        for (const dependencyType of ['devDependencies', 'peerDependencies']) {
          const otherDependencies = dependenciesCache[dependencyType];
          for (const otherDependencyNode of otherDependencies) {
            const otherDependencyKey = otherDependencyNode.key;
            if (
              isJSONStringLiteral(otherDependencyKey) &&
              dependencyNames.has(otherDependencyKey.value) &&
              !(
                dependencyType === 'peerDependencies' &&
                optionalPeerDependencyNames.has(otherDependencyKey.value)
              )
            ) {
              context.report({
                messageId: 'crossGroupDuplicate',
                node: otherDependencyNode,
                suggest: [
                  {
                    fix: fixRemoveObjectProperty(
                      context,
                      otherDependencyNode as unknown as ESTree.Property,
                    ),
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
