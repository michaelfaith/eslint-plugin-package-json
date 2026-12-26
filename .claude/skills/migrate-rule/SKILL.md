---
name: migrate-rule
description: Migrate one existing eslint-plugin-package-json rule from `createLegacyRule` and the `jsonc-eslint-parser` AST to `createRule` and the `@eslint/json` language, without changing its behavior. Use whenever the user asks to migrate, convert, or port a legacy rule in this repo. For a brand new rule, use create-rule instead.
argument-hint: <rule-name>
---

# Migrate a rule

Convert one rule per run.
This is a refactor, so users shouldn't notice any difference: the same reports, in the same positions, with the same messages, fixes, options, and documentation.
The existing tests are what prove it.

Read these first:

- [The create-rule skill](../create-rule/SKILL.md), for how `createRule`, options, visitors, reporting, and fixes work. Everything in its "Write the rule" section applies here, except where this skill says otherwise.
- `src/rules/consistent-package-manager-declaration.ts`, which has already been migrated.
- The rule and its test.

If no rule was named, list what's left in `legacyRules` in `src/plugin.ts` and ask which one.

## 1. Check that it can be migrated now

Stop and talk to the user before changing anything if either of these applies:

- **It imports `eslint-fix-utils`.** Those functions only accept ESTree nodes. Replacements for Momoa nodes are planned in [#2699](https://github.com/michaelfaith/eslint-plugin-package-json/issues/2699). Look for them in `src/utils`, and use them if they're there. If not, the rule is blocked, so suggest picking another one. Don't write a private copy for this rule, or cast the nodes to fit.
- **It's one of the simple `require-*` or `valid-*` rules.** They're all created by `src/utils/createSimpleRequirePropertyRule.ts` or `src/utils/createSimpleValidPropertyRule.ts`, so they can't be migrated one at a time. All of the rules from the same function have to move together. Confirm that's what the user wants, then see [Migrating a group](#migrating-a-group). Rules with their own file, such as `valid-author`, aren't part of a group.

## 2. Move the tests first

In the rule's test file, replace `legacyRuleTester` with `ruleTester`, and change nothing else.
Run it against the legacy rule wrapped in `toCompatRule`, which is how users get it today, by temporarily changing the test's import:

```ts
import { toCompatRule } from 'eslint-json-compat-utils';

import legacyRule from '../../rules/<name>.ts';

const rule = toCompatRule(legacyRule);
```

```shell
pnpm vitest run src/tests/rules/<name>.test.ts
```

This gives you a baseline, before the rule changes.

- **A fixture fails with "A fatal parsing error occurred".** The old parser accepted things that aren't valid JSON, such as trailing commas, unquoted names, `undefined`, and array holes. Rewrite the fixture as strict JSON that tests the same thing. If that changes the expected result, then the invalid syntax was the point of the test. It can't happen any more, so remove the test.
- **Anything else fails.** That's how the rule behaves for users today, so it isn't something to fix quietly. Show the user.

Then check the coverage, using the command in the create-rule skill.
Add tests for whatever is missing while the legacy rule is still there to show what the right answer is, along with these cases if they aren't covered:

- the same property nested somewhere other than the top level
- values of the wrong type
- `line` and `column` for every kind of report, in new tests or added to the existing ones
- a file that isn't a `package.json`

Some branches in the legacy rule can only be reached with syntax that isn't strict JSON, such as its checks for names that aren't strings.
Ignore those gaps, because the migrated rule won't have them.

Once the tests pass, **the expected results are frozen**.
Restore the original import, and don't change an expected position, message, output, or suggestion from here on.
If the migrated rule doesn't match, fix the rule.

## 3. Convert the rule

### Definition

- Replace `createLegacyRule` with `createRule`, and remove the `no-deprecated` disable comment above it.
- Annotate it with `const rule: JSONRuleModule = createRule({`.
- Remove any type arguments, and any types written by hand for the options or message ids, unless something else uses them.
- Keep `meta` the same: messages, schema, `defaultOptions`, category, and `recommended`. The only exception is a `default` in the schema, which has to move to `defaultOptions`. Watch out for options that fall back to `context.settings`, because a value in `defaultOptions` would override the setting.

### AST

| `jsonc-eslint-parser`                                      | Momoa                                           |
| :--------------------------------------------------------- | :---------------------------------------------- |
| `Program`                                                  | `Document`                                      |
| `Program > JSONExpressionStatement > JSONObjectExpression` | `Document > Object`                             |
| `Program:exit`                                             | `Document:exit`                                 |
| `JSONObjectExpression`, `.properties`                      | `Object`, `.members`                            |
| `JSONProperty`, `.key`                                     | `Member`, `.name`                               |
| `JSONArrayExpression`, `.elements[i]`                      | `Array`, `.elements[i].value`                   |
| `JSONLiteral`, then `typeof node.value`                    | `String`, `Number`, `Boolean`, or `Null`        |
| `isJSONStringLiteral(node)`                                | `node.type === 'String'`                        |
| `isJSONNullLiteral(node)`                                  | `node.type === 'Null'` (there's no `.value`)    |
| `node.raw`                                                 | `sourceCode.getText(node)`                      |
| `node.range`                                               | `sourceCode.getRange(node)`                     |
| `node.parent`                                              | `sourceCode.getParent(node)`                    |
| `getStaticJSONValue(node)`                                 | `JSON.parse(sourceCode.getText(node))`          |
| `sourceCode.ast.body[0].expression`                        | `sourceCode.ast.body`                           |
| `sourceCode.getLocFromIndex(index)`                        | unchanged                                       |
| `findLegacyPropertyWithKeyValue(node.properties, 'x')`     | `findMemberWithName(node.members, 'x')`         |
| `import type { AST } from 'jsonc-eslint-parser'`           | `import type { … } from '@humanwhocodes/momoa'` |

- **Selectors fail silently.** A visitor that still uses an old node name never runs, and nothing reports an error. Search the finished rule for `Program` and `JSON\w*(Expression|Literal|Property|Identifier)` to be sure that none are left.
- **Literals are the easiest thing to get wrong.** `value.type === 'JSONLiteral'` matched strings, numbers, booleans, and `null`. Check whether the rule relied on that.
- **Array elements are wrapped.** `Element` isn't the value, and reporting on it or on its value gives the same position, but only the value has the type you're checking for. There are no `null` holes in strict JSON, so checks for them can go.
- **Columns in `loc` start at 1, not 0.** `{ column: 0, line: 1 }` becomes `{ column: 1, line: 1 }`. Reporting with `node` needs no change.
- **Handling for syntax that isn't strict JSON can go.** That includes any handling for it in a helper, if no other rule needs it.
- **Fallbacks like `context.options[0] ?? {}` can go** when the rule has `defaultOptions`, because the options are always there.
- **Casts to ESTree types** (`as unknown as ESTree.Node`) were only there for the old parser. Remove them.

### Structure

Most legacy rules have a visitor for each property, save what they find in variables, and then report in `Program:exit`.
Replace that with a single `'Document > Object'` visitor that looks up what it needs with `findMemberWithName`.

There's one accepted difference.
If a top-level property is declared more than once, some legacy rules look at every one of them, while `findMemberWithName` only finds the first.
Don't add code or tests to preserve that.
It's a mistake in its own right, and that's what `json/no-duplicate-keys` is for.

A rule that does need to visit every object or array, at any depth, should use `Object` or `Array`.

Otherwise, keep the logic as it is.
Leave out unrelated cleanup, and if you find a bug, tell the user instead of fixing it here.

### Shared code

- If the rule uses a helper from `src/utils` that takes `jsonc-eslint-parser` nodes, and other legacy rules still use it, add a separate version for Momoa nodes. Don't make one helper handle both.
- If this was the last rule to use a legacy helper, delete the helper and its tests. `pnpm knip` finds the ones that are left over.
- If a shared fix helper formats the result differently from `eslint-fix-utils`, such as leaving less whitespace behind, that changes the expected output. Show the user the difference before updating the tests.

### Migrating a group

- Migrate the function that creates the rules, not the individual rules. The `require-` and `valid-` rules are separate groups, so migrate one of them at a time.
- For the baseline, wrap the rule that the function returns in `toCompatRule` temporarily, instead of changing the imports in the tests.
- Switch the tester in the tests for every rule in the group.
- For the coverage, include the function's file, and run all of the group's tests along with its own.
- In `src/plugin.ts`, move the whole spread, such as `...basicValidRules`.

## 4. Move the registration

In `src/plugin.ts`, move the rule from `legacyRules` to `rules`, next to the other migrated rules.
Leaving it in `legacyRules` would wrap it with `toCompatRule`, which expects the old AST.

If `legacyRules` is now empty, that's [Milestone 3](../../../docs/plans/parser-to-language-migration/plan.md) of the migration plan.
Tell the user, but leave that cleanup for its own change.

## 5. Check everything

Run every check from the create-rule skill, including the 100% coverage of the rule.
Then confirm that:

- the diff of the test file only has the new tester, fixtures rewritten as strict JSON, and added tests. No expected result has changed.
- `pnpm docs:generate --check` passes with no changes to the documentation, since `meta` is the same.
- nothing in the rule mentions the old node types, `jsonc-eslint-parser`, `estree`, or `eslint-fix-utils`.

Finish by telling the user:

- which fixtures were rewritten or removed, and why
- which tests were added
- any difference in behavior, however small, and any bug that you noticed and left alone
- the result of the checks

Don't commit or open a PR unless they ask.
Follow the first migration for the title: ``refactor(<name>): migrate rule to `json` language``.
