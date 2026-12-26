import type { AST } from 'jsonc-eslint-parser';

export type LegacyJSONPropertyWithKeyAndValue<Value extends string> = AST.JSONProperty & {
  key: AST.JSONStringLiteral;
  value: Value;
};

export function findLegacyPropertyWithKeyValue<Value extends string>(
  properties: AST.JSONProperty[],
  value: Value,
): LegacyJSONPropertyWithKeyAndValue<Value> | undefined {
  return properties.find(
    (property): property is LegacyJSONPropertyWithKeyAndValue<Value> =>
      property.key.type === 'JSONLiteral' && property.key.value === value,
  );
}
