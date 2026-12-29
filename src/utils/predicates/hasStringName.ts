import type { MemberNode, StringNode } from '@humanwhocodes/momoa';

export const hasStringName = (member: MemberNode): member is MemberNode & { name: StringNode } =>
  member.name.type === 'String';
