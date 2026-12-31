import type { ObjectNode } from '@humanwhocodes/momoa';

import { PROPERTY_ALIASES } from '../constants.ts';
import { createRule, type JSONRuleModule } from '../createRule.ts';
import { fixRemoveNode } from '../utils/fixRemoveNode.ts';
import { hasStringName } from '../utils/predicates/index.ts';

const rule: JSONRuleModule = createRule({
  create(context) {
    const prefer = context.options[0].prefer ?? {};

    return {
      'Document > Object': (node: ObjectNode) => {
        const occurrencesByName = Map.groupBy(
          node.members.filter(hasStringName),
          (member) => member.name.value,
        );

        for (const [canonical, alternative] of Object.entries(PROPERTY_ALIASES)) {
          const setting = prefer[canonical] ?? true;
          const preferred = setting === true ? canonical : setting;
          const [canonicalSpelling, alternativeSpelling] = [canonical, alternative].map((name) => ({
            name,
            occurrences: occurrencesByName.get(name) ?? [],
          }));

          if (
            canonicalSpelling.occurrences.length > 0 &&
            alternativeSpelling.occurrences.length > 0
          ) {
            const [reported, other] =
              preferred === alternative
                ? [canonicalSpelling, alternativeSpelling]
                : [alternativeSpelling, canonicalSpelling];

            for (const member of reported.occurrences) {
              context.report({
                data: {
                  other: other.name,
                  present: reported.name,
                },
                messageId: 'bothAliasesPresent',
                node: member.name,
                suggest: [
                  {
                    data: { property: reported.name },
                    fix: fixRemoveNode(context, member),
                    messageId: 'removeProperty',
                  },
                ],
              });
            }

            continue;
          }

          if (preferred === false) {
            continue;
          }

          const present =
            canonicalSpelling.occurrences.length > 0 ? canonicalSpelling : alternativeSpelling;
          if (present.name === preferred) {
            continue;
          }

          for (const member of present.occurrences) {
            context.report({
              data: { preferred, present: present.name },
              fix: (fixer) => fixer.replaceText(member.name, JSON.stringify(preferred)),
              messageId: 'preferAlias',
              node: member.name,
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
      description: 'Enforce a consistent spelling for properties that have a well-known alias.',
    },
    fixable: 'code',
    hasSuggestions: true,
    messages: {
      bothAliasesPresent: '`{{present}}` is an alias of `{{other}}`; declaring both is redundant.',
      preferAlias: 'Prefer `{{preferred}}` over `{{present}}`.',
      removeProperty: 'Remove `{{property}}`.',
    },
    schema: [
      {
        additionalProperties: false,
        properties: {
          prefer: {
            additionalProperties: false,
            description:
              'Specifies the spelling to enforce for each aliased property. Properties left unspecified keep their default, which is the canonical spelling.',
            properties: Object.fromEntries(
              Object.entries(PROPERTY_ALIASES).map(([canonical, alternative]) => [
                canonical,
                {
                  anyOf: [
                    { type: 'boolean' },
                    {
                      enum: [canonical, alternative],
                      type: 'string',
                    },
                  ],
                  description: `The spelling to enforce (\`${canonical}\` or \`${alternative}\`), \`true\` for the canonical one, or \`false\` to only report using both spellings at once.`,
                } as const,
              ]),
            ),
            type: 'object',
          },
        },
        type: 'object',
      },
    ],
    type: 'suggestion',
  },
  name: 'consistent-property-aliases',
});

export default rule;
