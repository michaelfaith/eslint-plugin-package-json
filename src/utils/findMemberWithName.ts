import type { MemberNode, StringNode } from '@humanwhocodes/momoa';

export type MemberWithSpecificName<Name extends string> = MemberNode & {
  name: StringNode & {
    value: Name;
  };
};

export function findMemberWithName<Name extends string>(
  members: MemberNode[],
  name: Name,
): MemberWithSpecificName<Name> | undefined {
  return members.find(
    (member): member is MemberWithSpecificName<Name> =>
      member.name.type === 'String' && member.name.value === name,
  );
}

export function findMembersWithNames(
  members: MemberNode[],
  names: string[],
): (MemberNode | undefined)[] {
  return names.map((name) => findMemberWithName(members, name));
}
