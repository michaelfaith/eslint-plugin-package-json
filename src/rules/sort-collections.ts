import detectIndent from 'detect-indent';
import { detectNewlineGraceful } from 'detect-newline';
import type { AST } from 'jsonc-eslint-parser';
import sortPackageJson from 'sort-package-json';

import { createLegacyRule } from '../createRule.ts';
import { isJSONStringLiteralArray } from '../utils/predicates/isJSONStringLiteral.ts';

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

const getFullyQualifiedKey = (
  node: AST.JSONProperty,
  isArrayElement = false,
): string | undefined => {
  if (node.key.type !== 'JSONLiteral') {
    return;
  }

  const keyPartsReversed = isArrayElement ? ['*', node.key.value] : [node.key.value];
  for (
    let currNode: AST.JSONNode | null | undefined = node.parent;
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
    currNode;
    currNode = currNode.parent
  ) {
    if (currNode.type === 'JSONProperty' && currNode.key.type === 'JSONLiteral') {
      keyPartsReversed.push(currNode.key.value);
    } else if (currNode.type === 'JSONArrayExpression') {
      return;
    }
  }
  return keyPartsReversed.reverse().join('.');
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

// eslint-disable-next-line @typescript-eslint/no-deprecated
const rule = createLegacyRule({
  create(context) {
    const toSort = new Map<string, null | string[]>(
      (context.options[0] ?? Array.from(defaultCollections)).map((entry) =>
        typeof entry === 'string' ? [entry, null] : [entry.key, entry.order],
      ),
    );

    const formatReplacement = (replacementJson: string, collection: AST.JSONExpression): string => {
      const { text } = context.sourceCode;
      const newline = detectNewlineGraceful(text);

      const jsonLines = replacementJson.split('\n');

      const collectionStartLine = collection.loc.start.line;
      const lineText = context.sourceCode.lines[collectionStartLine - 1];
      const leadingWhitespaceMatch = /^\s*/.exec(lineText);
      const leadingWhitespace = leadingWhitespaceMatch ? leadingWhitespaceMatch[0] : '';

      return jsonLines.map((l, i) => (i === 0 ? l : leadingWhitespace + l)).join(newline);
    };

    return {
      'JSONArrayExpression:exit': (collection) => {
        const node = collection.parent;

        if (node.type !== 'JSONProperty') {
          return;
        }

        const key = getFullyQualifiedKey(node);
        if (key === undefined) {
          return;
        }

        // `undefined` means the key isn't configured for sorting; `null` means
        // sort it the default way; an array is a custom order.
        const customOrder = toSort.get(key);
        if (customOrder === undefined) {
          return;
        }

        const currentOrder = collection.elements;

        // Bail if the elements aren't all strings.
        // We'll only operate on an array that's entirely comprised of strings.
        // Also, bail if the length is one or less.
        if (currentOrder.length <= 1 || !isJSONStringLiteralArray(currentOrder)) {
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
            loc: collection.loc,
            messageId: customOrder ? 'unsortedElementsCustom' : 'unsortedElements',
            node,
          });
        }
      },
      'JSONObjectExpression:exit': (collection) => {
        // A collection is either the value of a property, or an object directly
        // inside an array that is the value of a property (matched by `<key>.*`).
        const isArrayElement = collection.parent.type === 'JSONArrayExpression';
        const node = isArrayElement ? collection.parent.parent : collection.parent;

        if (node.type !== 'JSONProperty' || node.key.type !== 'JSONLiteral') {
          return;
        }

        const key = getFullyQualifiedKey(node, isArrayElement);
        if (key === undefined) {
          return;
        }

        // `undefined` means the key isn't configured for sorting; `null` means
        // sort it the default way; an array is a custom order.
        const customOrder = toSort.get(key);
        if (customOrder === undefined) {
          return;
        }

        const currentOrder = collection.properties;

        const isScripts = node.key.value === 'scripts';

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
          (propertyNode) => (propertyNode.key as AST.JSONStringLiteral).value,
          customOrder,
          naturalCompare,
        );

        if (currentOrder.some((property, i) => desiredOrder[i] !== property)) {
          context.report({
            data: {
              key,
            },
            fix: (fixer) => {
              const { text } = context.sourceCode;
              const { indent, type } = detectIndent(text);
              const indentUnit = type === 'tab' ? '\t' : indent;

              const replacementJson = JSON.stringify(
                desiredOrder.reduce<Record<string, unknown>>((out, property) => {
                  out[(property.key as AST.JSONStringLiteral).value] = JSON.parse(
                    context.sourceCode.getText(property.value),
                  );
                  return out;
                }, {}),
                null,
                indentUnit,
              );

              const result = formatReplacement(replacementJson, collection);
              return fixer.replaceText(collection, result);
            },
            loc: collection.loc,
            messageId: customOrder
              ? 'unsortedOrder'
              : isScripts
                ? 'unsortedScripts'
                : 'unsortedKeys',
            node,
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
