---
name: create-rule
description: Create a brand new lint rule in eslint-plugin-package-json, using `createRule` and the `@eslint/json` language, along with its tests and documentation page. Use whenever the user asks to add, create, implement, or scaffold a new rule in this repo. To convert an existing `createLegacyRule` rule, use migrate-rule instead.
---

# Create a rule

New rules are written for the `json/json` language from `@eslint/json`, using `createRule`.
Never use `createLegacyRule`, `jsonc-eslint-parser`, `eslint-json-compat-utils`, or a legacy helper like `fixRemoveLegacyNode` in a new rule.

`src/rules/consistent-package-manager-declaration.ts` and its test are the reference implementation.
Read both before writing anything, along with `src/createRule.ts`.

## 1. Settle the behavior

- Check the existing rules in `site/src/content/docs/rule-list.md`. If one already covers this, or could with a new option, say so before going further.
- New rules need an open issue labeled `status: accepting prs`. If the user hasn't given its number, search for it with `gh issue list --search "<name>"`, and ask if you can't find it. Read the issue and its comments, because the design is often settled there.
- Work out what is reported, on which node, with what message, and whether it can be fixed. Ask about anything that the issue leaves open and that users would notice.
- Name the rule in kebab case, following the existing prefixes (`no-`, `require-`, `valid-`, `restrict-`, `prefer-`, `consistent-`). Property names keep their own casing: `valid-packageManager`.

**Simple `require-<property>` and `valid-<property>` rules** don't get their own file.
Add an entry to `src/rules/require-properties.ts` or `src/rules/valid-properties.ts` instead, and skip to step 4.
Set `isRecommended: false` for a `valid-` rule (see [`meta`](#meta)).
Its tests are generated from the same list for `require-` rules, and written by hand in `src/tests/rules/valid-<property>.test.ts` for `valid-` rules.

## 2. Write the rule

Create `src/rules/<name>.ts`:

```ts
import type { ObjectNode } from '@humanwhocodes/momoa';

import { createRule, type JSONRuleModule } from '../createRule.ts';
import { findMemberWithName } from '../utils/findMemberWithName.ts';

const rule: JSONRuleModule = createRule({
  create(context) {
    const { allow } = context.options[0];

    return {
      'Document > Object': (node: ObjectNode) => {
        const license = findMemberWithName(node.members, 'license');

        if (license?.value.type === 'String' && !allow.includes(license.value.value)) {
          context.report({
            data: { license: license.value.value },
            messageId: 'notAllowed',
            node: license.value,
          });
        }
      },
    };
  },
  meta: {
    defaultOptions: [{ allow: ['MIT'] }],
    docs: {
      category: 'Best Practices',
      description: 'Enforce that the `license` is one of an allowed set.',
      recommended: false,
    },
    messages: {
      notAllowed: 'The license "{{ license }}" is not allowed.',
    },
    schema: [
      {
        additionalProperties: false,
        properties: {
          allow: {
            description: 'The licenses that are allowed.',
            items: { type: 'string' },
            type: 'array',
          },
        },
        type: 'object',
      },
    ],
    type: 'suggestion',
  },
  name: 'restrict-license',
});

export default rule;
```

### `createRule`

- **Keep the `: JSONRuleModule` annotation.** It looks redundant, but the project is moving to `isolatedDeclarations`, which needs every export to have an explicit type. The same goes for anything else that's exported.
- **Don't write types for the message ids or options.** They're inferred from `meta.messages`, `meta.schema` and `meta.defaultOptions`. Don't pass type arguments either.
- **Don't set `meta.languages` or `meta.docs.url`.** `createRule` sets both. It also makes the rule do nothing for files that aren't a `package.json`, so rules don't check the filename.
- **`name` has to match the filename** and the key in `src/plugin.ts`, because it's used to build the documentation URL.

### Options

- A rule without options has `schema: []` and no `defaultOptions`.
- A rule with options needs `defaultOptions`, and a `description` for each property in the schema. Both are linted, and the descriptions end up in the documentation.
- Put defaults in `defaultOptions`. Never use `default` in the schema.
- ESLint merges the user's options into `defaultOptions`, so options with a default are always present, and `context.options[0].allow` is safe. Without a default, the type includes `undefined`. If nothing has a default, use `defaultOptions: [{}]`.
- Arrays aren't merged. With the example above, `allow: ['ISC']` replaces `['MIT']` rather than adding to it. Test that, and mention it in the documentation.
- If `defaultOptions` doesn't match the schema, the error is an unhelpful "not assignable to type 'never'". Compare the two.
- `context.settings.packageJson` holds the plugin's shared settings. If a setting should act as the default for an option, leave that option out of `defaultOptions`. Otherwise it's always set, and you can't tell whether the user configured it.

### `meta`

- **`docs.recommended`:** `false`, unless the user says otherwise. Adding a rule to the `recommended` config is a breaking change.
- **`docs.category`:** `Best Practices` or `Stylistic`. `Stylistic` also adds the rule to the `stylistic` config, which has the same problem, so point that out to the user.
- **`docs.description`:** one sentence. It's copied into the README and the rule list.
- **`type`:** `problem` if the `package.json` is wrong or something could break, `suggestion` if there's a better way to do it, and `layout` if it's only about whitespace or order.
- **`docs.ruleGroup`:** only used by the `require-properties` and `valid-properties` groups. Leave it out.
- **`fixable: 'code'` and `hasSuggestions: true`:** only if the rule provides them.

### Visiting nodes

The AST comes from [Momoa](https://github.com/humanwhocodes/momoa/blob/main/js/src/typedefs.ts): `Document`, `Object`, `Member`, `Array`, `Element`, `String`, `Number`, `Boolean`, and `Null`.

- **For top-level properties, visit `'Document > Object'` and look them up with `findMemberWithName`** or `findMembersWithNames`. When a rule needs several properties, this gives it all of them at once, with no state to carry between visitors.
- Avoid selectors like `'Document > Object > Member[name.value=license]'`. They're tested against every member in the file, which is many times slower.
- Never visit plain `Object` or `Member` when only the top level matters. Nested objects can have the same property names, such as `config.license`.
- Array items are wrapped: `array.elements[0].value`.
- `String.value` is the decoded value. For the raw source, including quotes and escapes, use `context.sourceCode.getText(node)`.
- To get a plain value from a node, use `JSON.parse(context.sourceCode.getText(node))`.
- `member.name` is typed as either a `String` or an `Identifier`, which only exists in JSON5. When looping over members, a check for that in the loop leaves a branch that can't be covered. Filter them first instead. If another rule already does this, share it from `src/utils`:

  ```ts
  const namedMembers = node.members.filter(
    (member): member is MemberWithSpecificName<string> => member.name.type === 'String',
  );
  ```

- Nodes have no `parent`. Use `context.sourceCode.getParent(node)`.
- Only import types from `@humanwhocodes/momoa`. It's a dev dependency, so it isn't there at runtime for users.
- Don't assume a property has the right type. `package.json` files can contain anything, so check `node.type` before using a value.

### Reporting and fixing

- Report on the most specific node: the value if the value is wrong, `member.name` if the name is wrong, and the whole member if it shouldn't be there.
- Always use `messageId`, with `data` for placeholders.
- If you need `loc` instead of `node`, columns start at 1. The start of the file is `{ column: 1, line: 1 }`.
- Use `fix` only when the result means the same thing. If it could lose information or change behavior, use `suggest`.
- A fix has to leave valid JSON behind. Quote and escape with `JSON.stringify`, and handle the commas when adding or removing members, whether the member is first, last, or the only one.
- Match the file's formatting when inserting more than a single value. `detect-indent` and `detect-newline` are already dependencies.
- For ranges, use `context.sourceCode.getRange(node)`.
- To remove a member or an array element, use `fixRemoveNode` from `src/utils/fixRemoveNode.ts`. It takes the comma with it, but leaves the surrounding whitespace, which can mean a blank line. Pass it the `Member` or `Element`, not its value:

  ```ts
  fix: fixRemoveNode(context, member),
  ```

  If the removal is only one part of a fix, use `yield* fixRemoveNode(context, member)(fixer)` in a generator.

- Before writing a helper to add members, look in `src/utils` for an existing one. If there isn't one, base it on `addProperty` in the reference rule.

### Register it

In `src/plugin.ts`, import the rule and add it to the `rules` object, next to `consistent-package-manager-declaration`.
Don't add it to `legacyRules`.

## 3. Test it

Create `src/tests/rules/<name>.test.ts`, using `ruleTester` from `./ruleTester.ts`, not `legacyRuleTester`:

```ts
import rule from '../../rules/restrict-license.ts';
import { ruleTester } from './ruleTester.ts';

ruleTester.run('restrict-license', rule, {
  invalid: [
    {
      code: `{
  "license": "GPL-3.0"
}
`,
      errors: [
        {
          column: 14,
          data: { license: 'GPL-3.0' },
          endColumn: 23,
          endLine: 2,
          line: 2,
          messageId: 'notAllowed',
        },
      ],
    },
  ],
  valid: [
    '{}',
    '{ "license": "MIT" }',
    '{ "license": 123 }',
    '{ "config": { "license": "GPL-3.0" } }',
    { code: '{ "license": "GPL-3.0" }', filename: 'not-a-package.json' },
  ],
});
```

- `filename` defaults to `package.json`.
- Fixtures have to be strict JSON, with no comments, trailing commas, or unquoted names.
- Assert `line`, `column`, `endLine`, and `endColumn`, and `data` whenever the message has placeholders.
- Give the full `output` for every fix, and the `suggestions` with their `output` for every suggestion.
- Cover each option, both set and left as the default, values of the wrong type, the same property nested somewhere else, an empty object, and a file that isn't a `package.json`.
- For fixes, cover the member being first, last, and the only one. If the fix inserts more than a single value, cover tabs as well as spaces.

The rule needs 100% coverage for statements, branches, functions, and lines:

```shell
pnpm vitest run src/tests/rules/<name>.test.ts --coverage --coverage.include=src/rules/<name>.ts --coverage.reporter=text
```

If a branch can't be covered, it usually can't happen, so remove it.
Don't use coverage ignore comments or type assertions to get there.
Any helper that you add to `src/utils` needs full coverage too.

## 4. Document it

Generate the page, which also adds the rule to the lists in `README.md` and `site/src/content/docs/rule-list.md`:

```shell
pnpm docs:generate --init-rule-docs
```

This creates `site/src/content/docs/rules/<name>.mdx` with the title, description, notices, and options table.
Simple `require-` and `valid-` rules go in the `require-properties` and `valid-properties` subdirectories.
Don't edit the generated parts by hand. Change the rule's `meta`, then run `pnpm docs:generate` again.

If the rule has options, the new page already has an `## Options` section, straight after the header.
Write the rest of the page around it, in this order, following the existing ones:

1. The import, straight after `{/* end auto-generated rule header */}`:

   ```mdx
   import RuleExamples from '~/components/RuleExamples.astro';
   ```

2. A sentence or two on what the rule does.
3. `## More Details`, on why it matters and how it behaves. Leave it out if there's nothing to add.
4. `## Examples`, using `<RuleExamples>` with `incorrect` and `correct` slots. If there are options, add an example for each one that changes what's reported.
5. `## Options`, if there are any. Keep the generated table between its two marker comments, and add any explanation around it.
6. `## When Not to Use It`, `## Related Rules`, and `## Further Reading`, where they help.

`site/src/content/docs/rules/no-redundant-publishConfig.mdx` is a good example without options, and `consistent-package-manager-declaration.mdx` is one with them.

- Leave a blank line between the `<div slot="...">` tags and the code blocks inside them, or they won't render.
- Links to other rules are lowercase: `/rules/require-properties/require-publishconfig`.
- Put each sentence on its own line.
- Make sure that every example is reported, or not, as the page claims. The simplest way is to have the same `package.json` as a test case.

## 5. Check everything

Fix whatever these find, rather than turning off lint rules:

```shell
pnpm format
pnpm typecheck
pnpm site:sync
pnpm lint
pnpm vitest run
pnpm docs:generate --check
pnpm site:build
pnpm build
pnpm knip
pnpm knip:strict
```

- Only `pnpm lint`, `pnpm typecheck`, and `pnpm vitest run` are safe to run at the same time. The others write to the same files, or read what another one writes.
- `pnpm knip` prints some configuration hints even when it passes. Go by the exit code.
- `pnpm lint` reports errors in `site/` if `pnpm site:sync` hasn't been run.
- `pnpm build` has to come after `pnpm docs:generate`, which leaves a build without types behind, and before `pnpm knip:strict`, which reads the build.
- `pnpm site:build` checks the links in the documentation.

CI also runs the tests on ESLint v9, so there's no need to do that locally.
If the rule needs a workaround for that, add it to `docs/technical-debt/eslint-v9.md`.

Finish by telling the user what the rule reports, any behavior you decided on yourself, and the result of the checks, including coverage.
Don't commit or open a PR unless they ask.
If they're a contributor, remind them that the project's [AI policy](https://eslint-plugin-package-json.dev/getting-involved/contributing/#contributing-with-ai) asks them to understand the code they submit, and to describe it in their own words.
