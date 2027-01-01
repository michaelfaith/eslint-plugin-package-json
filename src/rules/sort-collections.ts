import type { JSONSyntaxElement } from '@eslint/json';
import type { ArrayNode, ObjectNode, StringNode, ValueNode } from '@humanwhocodes/momoa';
import detectIndent from 'detect-indent';
import { detectNewlineGraceful } from 'detect-newline';
import sortPackageJson from 'sort-package-json';

import { createRule, type JSONRuleModule } from '../createRule.ts';
import { hasStringName } from '../utils/predicates/index.ts';

const defaultCollections = new Set([
  'bundleDependencies',
  'bundledDependencies',
  'config',
  'cpu',
  'dependencies',
  'devDependencies',
  'files',
  'keywords',
  'optionalDependencies',
  'os',
  'overrides',
  'peerDependencies',
  'peerDependenciesMeta',
  'scripts',
]);

/**
 * @param path The nodes from the root of the document down to, and including, the property.
 */
const getFullyQualifiedKey = (
  path: JSONSyntaxElement[],
  isArrayElement = false,
): string | undefined => {
  if (path.some((node) => node.type === 'Array')) {
    return;
  }

  const keyParts = path.flatMap((node) =>
    node.type === 'Member' && hasStringName(node) ? [node.name.value] : [],
  );
  return [...keyParts, ...(isArrayElement ? ['*'] : [])].join('.');
};

const lexicographicCompare = (a: string, b: string) => (a > b ? 1 : a < b ? -1 : 0);

const sortEntries = <T>(
  entries: T[],
  getValue: (entry: T) => string,
  customOrder: string[] | null,
  compareFn: (a: string, b: string) => number = lexicographicCompare,
): T[] => {
  const orderIndex = new Map((customOrder ?? []).map((key, index) => [key, index]));

  const rank = (key: string) => orderIndex.get(key) ?? orderIndex.size;

  return entries.toSorted((a, b) => {
    const aValue = getValue(a);
    const bValue = getValue(b);

    const ai = rank(aValue);
    const bi = rank(bValue);

    return ai === bi ? compareFn(aValue, bValue) : ai - bi;
  });
};

const rule: JSONRuleModule = createRule({
  create(context) {
    const toSort = new Map<string, null | string[]>(
      context.options[0].map((entry) =>
        typeof entry === 'string' ? [entry, null] : [entry.key, entry.order],
      ),
    );

    const formatReplacement = (replacementJson: string, collection: ValueNode): string => {
      const { text } = context.sourceCode;
      const newline = detectNewlineGraceful(text);

      const jsonLines = replacementJson.split('\n');

      const collectionStartLine = collection.loc.start.line;
      const lineText = context.sourceCode.lines[collectionStartLine - 1];
      const leadingWhitespace = lineText.slice(0, lineText.length - lineText.trimStart().length);

      return jsonLines.map((l, i) => (i === 0 ? l : leadingWhitespace + l)).join(newline);
    };

    return {
      'Array:exit': (collection: ArrayNode) => {
        const path = context.sourceCode.getAncestors(collection);

        if (path.at(-1)?.type !== 'Member') {
          return;
        }

        const key = getFullyQualifiedKey(path);
        if (key === undefined) {
          return;
        }

        // `undefined` means the key isn't configured for sorting; `null` means
        // sort it the default way; an array is a custom order.
        const customOrder = toSort.get(key);
        if (customOrder === undefined) {
          return;
        }

        const currentOrder = collection.elements.map((element) => element.value);

        // Bail if the elements aren't all strings.
        // We'll only operate on an array that's entirely comprised of strings.
        // Also, bail if the length is one or less.
        if (
          currentOrder.length <= 1 ||
          !currentOrder.every((element): element is StringNode => element.type === 'String')
        ) {
          return;
        }

        // Negated patterns in `files` only apply to the patterns before them, so
        // reordering could change which files get published.
        if (key === 'files' && currentOrder.some((element) => element.value.startsWith('!'))) {
          return;
        }

        const desiredOrder = sortEntries(currentOrder, (element) => element.value, customOrder);

        if (currentOrder.some((element, i) => desiredOrder[i] !== element)) {
          context.report({
            data: {
              key,
            },
            fix: (fixer) => {
              const { text } = context.sourceCode;
              const { indent, type } = detectIndent(text);
              const indentUnit = type === 'tab' ? '\t' : indent;

              const replacementJson = JSON.stringify(
                desiredOrder.map((element) => element.value),
                null,
                indentUnit,
              );

              const result = formatReplacement(replacementJson, collection);
              return fixer.replaceText(collection, result);
            },
            messageId: customOrder ? 'unsortedElementsCustom' : 'unsortedElements',
            node: collection,
          });
        }
      },
      'Object:exit': (collection: ObjectNode) => {
        // A collection is either the value of a property, or an object directly
        // inside an array that is the value of a property (matched by `<key>.*`).
        const ancestors = context.sourceCode.getAncestors(collection);
        const isArrayElement = ancestors.at(-1)?.type === 'Element';
        // Leave out the `Element` and `Array` between the property and the object.
        const path = isArrayElement ? ancestors.slice(0, -2) : ancestors;
        const node = path.at(-1);

        if (node?.type !== 'Member' || !hasStringName(node)) {
          return;
        }

        const key = getFullyQualifiedKey(path, isArrayElement);
        if (key === undefined) {
          return;
        }

        // `undefined` means the key isn't configured for sorting; `null` means
        // sort it the default way; an array is a custom order.
        const customOrder = toSort.get(key);
        if (customOrder === undefined) {
          return;
        }

        const currentOrder = collection.members.filter(hasStringName);

        const isScripts = node.name.value === 'scripts';

        // The "natural" order for keys not pinned by a custom order: `scripts`
        // are lifecycle-aware (via `sort-package-json`), everything else is
        // lexicographical.
        let naturalCompare: (a: string, b: string) => number;
        if (isScripts) {
          const scriptsSource = context.sourceCode.getText(node);
          const minimalJson = JSON.parse(`{${scriptsSource}}`) as {
            scripts: Record<string, unknown>;
          };
          const { scripts: sortedScripts } = sortPackageJson(minimalJson);
          const lifecycleIndex = new Map(Object.keys(sortedScripts).map((k, i) => [k, i]));
          naturalCompare = (a, b) => (lifecycleIndex.get(a) ?? 0) - (lifecycleIndex.get(b) ?? 0);
        } else {
          naturalCompare = lexicographicCompare;
        }

        // Custom order (if any) takes precedence; keys not listed in it fall
        // back to the natural order above (lifecycle-aware for `scripts`).
        const desiredOrder = sortEntries(
          currentOrder,
          (member) => member.name.value,
          customOrder,
          naturalCompare,
        );

        if (currentOrder.some((member, i) => desiredOrder[i] !== member)) {
          context.report({
            data: {
              key,
            },
            fix: (fixer) => {
              const { text } = context.sourceCode;
              const { indent, type } = detectIndent(text);
              const indentUnit = type === 'tab' ? '\t' : indent;

              const replacementJson = JSON.stringify(
                desiredOrder.reduce<Record<string, unknown>>((out, member) => {
                  out[member.name.value] = JSON.parse(context.sourceCode.getText(member.value));
                  return out;
                }, {}),
                null,
                indentUnit,
              );

              const result = formatReplacement(replacementJson, collection);
              return fixer.replaceText(collection, result);
            },
            messageId: customOrder
              ? 'unsortedOrder'
              : isScripts
                ? 'unsortedScripts'
                : 'unsortedKeys',
            node: collection,
          });
        }
      },
    };
  },
  meta: {
    defaultOptions: [Array.from(defaultCollections)],
    docs: {
      category: 'Stylistic',
      description:
        'Selected collections must be in a consistent order (lexicographical for most; lifecycle-aware for scripts).',
    },
    fixable: 'code',
    messages: {
      unsortedElements: "Elements in '{{ key }}' are not in lexicographical order",
      unsortedElementsCustom: "Elements in '{{ key }}' are not in the specified order",
      unsortedKeys: "Entries in '{{ key }}' are not in lexicographical order",
      unsortedOrder: "Entries in '{{ key }}' are not in the specified order",
      unsortedScripts:
        "Entries in 'scripts' are not in lexicographical order and grouped by lifecycle",
    },
    schema: [
      {
        description:
          'Array of package properties to require sorting. Object properties and string arrays are sorted lexicographically (lifecycle-aware for `scripts`), unless a custom order is specified.',
        items: {
          anyOf: [
            {
              type: 'string',
            },
            {
              additionalProperties: false,
              properties: {
                key: {
                  description: 'The package property containing the collection to sort.',
                  type: 'string',
                },
                order: {
                  description:
                    'The order to sort the collection by. Key or element values not listed here are appended in lexicographical order.',
                  items: {
                    type: 'string',
                  },
                  type: 'array',
                  uniqueItems: true,
                },
              },
              required: ['key', 'order'],
              type: 'object',
            },
          ],
        },
        type: 'array',
      },
    ],
    type: 'layout',
  },
  name: 'sort-collections',
});

export default rule;
