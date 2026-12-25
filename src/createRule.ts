import type { JSONRuleDefinition } from '@eslint/json';
import type { AST as ESLintAST, SourceCode as EslintSourceCode, Rule } from 'eslint';
import type * as ESTree from 'estree';
import type { FromSchema as InferJsonSchemaType, JSONSchema } from 'json-schema-to-ts';
import type { AST, RuleListener } from 'jsonc-eslint-parser';

import { isPackageJson } from './utils/predicates/index.ts';

export type ASTBodyExpression = ESTree.Expression & {
  properties: ASTBodyProperty[];
};

export type ASTBodyProperty = AST.JSONProperty & {
  value: string;
};

export interface ASTBodyStatement extends ESTree.ExpressionStatement {
  expression: ASTBodyExpression;
}

export interface PackageAST extends ESLintAST.Program {
  body: [ASTBodyStatement];
}

export interface PluginSettings {
  /**
   * Whether `require-*` rules, if used, should enforce the presence of
   * the corresponding property *in package.json files with `"private": true`*.
   *
   * If not specified, it will not enforce the presence only of `name` and `version` properties.
   */
  enforceForPrivate?: boolean;
}

export interface LegacyRuleContext<Options extends unknown[] = unknown[]> extends Rule.RuleContext {
  options: Options;
  settings: {
    packageJson?: PluginSettings;
  };
  sourceCode: LegacySourceCode;
}

export interface LegacyRuleModule<
  Options extends unknown[] = unknown[],
  Schema extends JSONSchema[] = JSONSchema[],
> {
  create(context: LegacyRuleContext<Options>): RuleListener;
  meta: Omit<Rule.RuleMetaData, 'defaultOptions' | 'docs' | 'schema'> & {
    defaultOptions?: NoInfer<Options>;
    docs?: Rule.RuleMetaData['docs'] & {
      category?: string;
      /** An optional route segment to group this rule under */
      ruleGroup?: string;
    };
    schema?: Schema;
  };
}

type JSONRule<
  MessageIds extends string = string,
  Options extends unknown[] = unknown[],
> = JSONRuleDefinition<{
  ExtRuleDocs: {
    category?: string;
    /** An optional route segment to group this rule under */
    ruleGroup?: string;
  };
  MessageIds: MessageIds;
  RuleOptions: Options;
}>;

/** A rule for the `json/json` language, as returned by `createRule`. */
export interface JSONRuleModule extends JSONRule {
  meta: NonNullable<JSONRule['meta']>;
}

type JSONRuleContext<MessageIds extends string, Options extends unknown[]> = Omit<
  Parameters<JSONRule<MessageIds, Options>['create']>[0],
  'settings'
> & {
  settings: {
    packageJson?: PluginSettings;
  };
};

export type RuleModule = JSONRuleModule | LegacyRuleModule;

export interface LegacySourceCode extends EslintSourceCode {
  ast: PackageAST;
}

type InferJsonSchemasTupleType<T extends JSONSchema[]> = {
  [K in keyof T]?: InferJsonSchemaType<T[K]>;
};

/**
 * Rule options type is inferred from the JSON schema by [json-schema-to-ts](https://www.npmjs.com/package/json-schema-to-ts).
 * If you're not satisfied with the inferred type, you may specify it manually in the first type parameter.
 * @deprecated please don't create new jsonc-eslint-parser based rules.  Use createRule instead.
 */
export const createLegacyRule = <
  OptionsOverride extends unknown[] = never,
  const Schema extends JSONSchema[] = JSONSchema[],
  // `[T] extends [never]` correctly checks if `T` is `never`, see https://www.typescriptlang.org/docs/handbook/2/conditional-types.html#distributive-conditional-types
  _OptionsResolved extends unknown[] = [OptionsOverride] extends [never]
    ? InferJsonSchemasTupleType<Schema>
    : OptionsOverride,
>(
  rule: LegacyRuleModule<_OptionsResolved, Schema> & { name: string },
): LegacyRuleModule<_OptionsResolved, Schema> => {
  const ruleGroup = rule.meta.docs?.ruleGroup;
  return {
    create(context) {
      return isPackageJson(context.filename) ? rule.create(context) : {};
    },
    meta: {
      ...rule.meta,
      docs: {
        ...rule.meta.docs,
        url: `https://eslint-plugin-package-json.dev/rules/${ruleGroup ? `${ruleGroup}/` : ''}${rule.name}/`,
      },
    },
  };
};

/** Marks the properties of an option that are set in `defaultOptions` as always present. */
type WithDefaults<Option, Default> = Option extends readonly unknown[]
  ? Option
  : Option extends object
    ? Option & Required<Pick<Option, keyof Default & keyof Option>>
    : Option;

/**
 * The options a rule receives, after ESLint has merged the user's options with `defaultOptions`.
 * Anything that `defaultOptions` doesn't cover may be `undefined`.
 */
type ResolvedOptions<Schema extends JSONSchema[], Defaults extends unknown[]> = {
  [K in keyof Schema]: K extends keyof Defaults
    ? WithDefaults<InferJsonSchemaType<Schema[K]>, Defaults[K]>
    : InferJsonSchemaType<Schema[K]> | undefined;
};

/**
 * Create a rule for the `json/json` language, given a definition and rule name.
 * `meta.languages` is set automatically, so rules don't need to declare it themselves.
 *
 * The types are inferred, so there's no need to pass any in:
 * - message ids, from `meta.messages`
 * - options, from `meta.schema` and `meta.defaultOptions`
 */
export const createRule = <
  MessageIds extends string,
  const Schema extends JSONSchema[] = [],
  Defaults extends unknown[] = [],
>(rule: {
  create(
    context: JSONRuleContext<MessageIds, ResolvedOptions<Schema, Defaults>>,
  ): ReturnType<JSONRule['create']>;
  meta: Omit<JSONRuleModule['meta'], 'defaultOptions' | 'messages' | 'schema'> & {
    defaultOptions?: Defaults & NoInfer<InferJsonSchemasTupleType<Schema>>;
    messages: Record<MessageIds, string>;
    schema?: Schema;
  };
  name: string;
}): JSONRuleModule => {
  const ruleGroup = rule.meta.docs?.ruleGroup;
  return {
    create(context) {
      return isPackageJson(context.filename)
        ? // ESLint validates the options against the schema, but only knows them as `unknown[]`
          rule.create(context as JSONRuleContext<MessageIds, ResolvedOptions<Schema, Defaults>>)
        : {};
    },
    meta: {
      languages: ['json/json'],
      ...rule.meta,
      docs: {
        ...rule.meta.docs,
        url: `https://eslint-plugin-package-json.dev/rules/${ruleGroup ? `${ruleGroup}/` : ''}${rule.name}/`,
      },
    },
  };
};
