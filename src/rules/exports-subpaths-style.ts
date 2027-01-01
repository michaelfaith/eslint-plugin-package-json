import type { ObjectNode, ValueNode } from '@humanwhocodes/momoa';

import { createRule, type JSONRuleModule } from '../createRule.ts';
import { findMemberWithName } from '../utils/findMemberWithName.ts';
import { hasStringName } from '../utils/predicates/index.ts';

function isImplicitFormat(node: ValueNode): boolean {
  return (
    node.type !== 'Object' ||
    // Implicit format = no subpath keys (keys starting with ".")
    // All keys are conditions: import, require, node, default, types, browser
    node.members.filter(hasStringName).every((member) => !member.name.value.startsWith('.'))
  );
}

const rule: JSONRuleModule = createRule({
  create(context) {
    const { prefer } = context.options[0];

    function validateForExplicit(value: ValueNode) {
      // A top-level null is not a root export; Node treats it as if the
      // exports field were absent (legacy resolution). Wrapping it would
      // enable encapsulation and change runtime behavior.
      if (value.type === 'Null') {
        return;
      }

      if (
        (value.type !== 'String' &&
          value.type !== 'Number' &&
          value.type !== 'Boolean' &&
          value.type !== 'Object') ||
        !isImplicitFormat(value)
      ) {
        return;
      }

      context.report({
        fix(fixer) {
          const valueText = context.sourceCode.getText(value);
          const fixedValue = JSON.stringify(
            // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- JSON.parse required for wrapping
            { '.': JSON.parse(valueText) },
            null,
            2,
          );
          return fixer.replaceText(value, fixedValue);
        },
        messageId: 'preferExplicit',
        node: value,
      });
    }

    function validateForImplicit(value: ValueNode) {
      // Only transform if there's exactly one property and it's "."
      if (value.type !== 'Object' || value.members.length !== 1) {
        return;
      }

      const dotMember = findMemberWithName(value.members, '.');

      // A null target means "not exported". Rewriting `{ ".": null }` to
      // `null` removes encapsulation and restores legacy resolution.
      if (!dotMember || dotMember.value.type === 'Null') {
        return;
      }

      context.report({
        fix(fixer) {
          const valueText = context.sourceCode.getText(dotMember.value);
          const fixedValue = JSON.stringify(JSON.parse(valueText), null, 2);
          return fixer.replaceText(value, fixedValue);
        },
        messageId: 'preferImplicit',
        node: value,
      });
    }

    function validateExports(node: ObjectNode) {
      const value = findMemberWithName(node.members, 'exports')?.value;
      if (!value) {
        return;
      }

      if (prefer === 'explicit') {
        validateForExplicit(value);
      } else {
        validateForImplicit(value);
      }
    }

    return {
      'Document > Object': (node: ObjectNode) => {
        validateExports(node);

        const publishConfig = findMemberWithName(node.members, 'publishConfig')?.value;
        if (publishConfig?.type === 'Object') {
          validateExports(publishConfig);
        }
      },
    };
  },
  meta: {
    defaultOptions: [{ prefer: 'explicit' }],
    docs: {
      category: 'Stylistic',
      description:
        'Enforce consistent format for the exports field (implicit or explicit subpaths).',
      recommended: false,
    },
    fixable: 'code',
    messages: {
      preferExplicit: 'Prefer explicit subpaths format with "." key for single root export.',
      preferImplicit: 'Prefer implicit format without "." key for single root export.',
    },
    schema: [
      {
        additionalProperties: false,
        properties: {
          prefer: {
            description: 'Specifies which exports format to enforce.',
            enum: ['implicit', 'explicit'],
            type: 'string',
          },
        },
        type: 'object',
      },
    ],
    type: 'suggestion',
  },
  name: 'exports-subpaths-style',
});

export default rule;
