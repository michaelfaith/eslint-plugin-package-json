import type { MemberNode, StringNode } from '@humanwhocodes/momoa';

import { hasStringName } from './predicates/index.ts';

/**
 * Get the members of the object that a member holds, including any with a repeated name.
 * If there's no member, or its value isn't an object, the result is empty.
 */
export const getNamedMembers = (member?: MemberNode): (MemberNode & { name: StringNode })[] =>
  member?.value.type === 'Object' ? member.value.members.filter(hasStringName) : [];
