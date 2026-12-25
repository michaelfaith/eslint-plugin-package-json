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
export type RuleModule = JSONRuleDefinition | LegacyRuleModule;

export interface LegacySourceCode extends EslintSourceCode {
  ast: PackageAST;
}

type InferJsonSchemasTupleType<T extends JSONSchema[]> = {
  [K in keyof T]?: InferJsonSchemaType<T[K]>;
};

/**
 * Rule options type is inferred from the JSON schema by [json-schema-to-ts](https://www.npmjs.com/package/json-schema-to-ts).
 * If you're not satisfied with the inferred type, you may specify it manually in the first type parameter.
 * @deprecated please don't create new jsonc-eslint-parser based rules.  Used createRule instead.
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

/**
 * Create a `JSONRuleDefinition`, given a definition and rule name.
 * If the rule has message ids and / or options, the type(s) for those, need to be passed in.
 */
export const createRule = <MessageIds extends string, RuleOptions extends unknown[] = unknown[]>(
  rule: JSONRuleDefinition<{ MessageIds: MessageIds; RuleOptions: RuleOptions }> & { name: string },
): JSONRuleDefinition<{ MessageIds: MessageIds; RuleOptions: RuleOptions }> => {
  const ruleGroup = rule.meta?.docs?.ruleGroup;
  return {
    create(context) {
      return isPackageJson(context.filename) ? rule.create(context) : {};
    },
    meta: {
      ...rule.meta,
      docs: {
        ...rule.meta?.docs,
        url: `https://eslint-plugin-package-json.dev/rules/${typeof ruleGroup === 'string' ? `${ruleGroup}/` : ''}${rule.name}/`,
      },
    },
  };
};
