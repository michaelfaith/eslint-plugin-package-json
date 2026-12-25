import type { MemberNode, StringNode } from '@humanwhocodes/momoa';
import type { AST } from 'jsonc-eslint-parser';

export type MemberWithSpecificName<Value extends string> = MemberNode & {
  name: StringNode & {
    value: Value;
  };
};

export function findMemberWithName<Value extends string>(
  properties: MemberNode[],
  value: Value,
): MemberWithSpecificName<Value> | undefined {
  return properties.find(
    (property): property is MemberWithSpecificName<Value> =>
      property.name.type === 'String' && property.name.value === value,
  );
}

export function findMembersWithNames(
  properties: MemberNode[],
  values: string[],
): (MemberNode | undefined)[] {
  return values.map((value) =>
    properties.find((property) => property.name.type === 'String' && property.name.value == value),
  );
}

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
