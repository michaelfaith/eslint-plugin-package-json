import type { MemberNode, ObjectNode, StringNode } from '@humanwhocodes/momoa';

import { hasStringName } from './predicates/index.ts';

/**
 * Get the members of an object, in the order that its properties have once it's parsed.
 * That's the order the validators' indexes refer to, and it can differ from the source order:
 * integer-like keys come first, and a repeated key only appears once, with its last value.
 * Building an object from the members applies those same rules to the nodes.
 */
export const getMembersInParsedOrder = (node: ObjectNode): (MemberNode & { name: StringNode })[] =>
  Object.values(
    Object.fromEntries(
      node.members.filter(hasStringName).map((member) => [member.name.value, member]),
    ),
  );
