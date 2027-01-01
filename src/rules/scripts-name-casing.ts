import type { ObjectNode } from '@humanwhocodes/momoa';
import { kebabCase } from 'change-case';

import { createRule, type JSONRuleModule } from '../createRule.ts';
import { findMemberWithName } from '../utils/findMemberWithName.ts';
import { hasStringName } from '../utils/predicates/index.ts';

const BUILT_IN_SCRIPTS_IN_CAMEL_CASE = new Set([
  // See https://docs.npmjs.com/cli/v11/using-npm/scripts
  'prepublishOnly',
  // https://pnpm.io/scripts#pnpmdevpreinstall
  'pnpm:devPreinstall',
]);

const rule: JSONRuleModule = createRule({
  create(context) {
    const { ignoreNames = [], ignorePatterns = [] } = context.options[0];
    const ignoreRegexes = ignorePatterns.map((pattern) => new RegExp(pattern));

    const isIgnored = (name: string) =>
      ignoreNames.includes(name) || ignoreRegexes.some((regex) => regex.test(name));

    return {
      'Document > Object': (node: ObjectNode) => {
        const scripts = findMemberWithName(node.members, 'scripts')?.value;
        if (scripts?.type !== 'Object') {
          return;
        }

        for (const { name } of scripts.members.filter(hasStringName)) {
          const key = name.value;
          if (BUILT_IN_SCRIPTS_IN_CAMEL_CASE.has(key) || isIgnored(key)) {
            continue;
          }

          // Don't include a leading '.'
          const kebabCaseKey = (key.startsWith('.') ? key.slice(1) : key)
            .split(':')
            .map((segment) => kebabCase(segment))
            .join(':');
          if (kebabCaseKey !== (key.startsWith('.') ? key.slice(1) : key)) {
            context.report({
              data: {
                property: key,
              },
              messageId: 'invalidCase',
              node: name,
              suggest: [
                {
                  data: {
                    property: key,
                  },
                  fix: (fixer) => {
                    return fixer.replaceText(
                      name,
                      JSON.stringify(key.startsWith('.') ? `.${kebabCaseKey}` : kebabCaseKey),
                    );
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
    defaultOptions: [{}],
    docs: {
      category: 'Stylistic',
      description:
        'Enforce that names for `scripts` are in kebab case (optionally separated by colons).',
    },
    hasSuggestions: true,
    messages: {
      convertToKebabCase: 'Convert {{ property }} to kebab case.',
      invalidCase: 'Script name {{ property }} should be in kebab case.',
    },
    schema: [
      {
        additionalProperties: false,
        properties: {
          ignoreNames: {
            items: {
              type: ['string'],
            },
            type: ['array'],
            description: 'Specific script names to ignore.',
          },
          ignorePatterns: {
            items: {
              type: ['string'],
            },
            type: ['array'],
            description: 'Regex patterns for script names to ignore.',
          },
        },
        type: 'object',
      },
    ],
    type: 'suggestion',
  },
  name: 'scripts-name-casing',
});

export default rule;
