import type { JSONSourceCode } from '@eslint/json';
import type { ElementNode, MemberNode } from '@humanwhocodes/momoa';
import type { Rule } from 'eslint';

/**
 * Given an object member or array element, create a fixer function that can be
 * provided to a report descriptor, which removes that node along with the comma
 * that's no longer necessary. That's the trailing comma, if there is one, or
 * the preceding comma if the node is last in its object / array.
 */
export const fixRemoveNode = (
  context: { sourceCode: JSONSourceCode },
  node: ElementNode | MemberNode,
) =>
  function* (fixer: Rule.RuleFixer): Generator<Rule.Fix, void> {
    const tokenBefore = context.sourceCode.getTokenBefore(node);
    const tokenAfter = context.sourceCode.getTokenAfter(node);

    if (tokenAfter?.type === 'Comma') {
      yield fixer.remove(node);
      yield fixer.remove(tokenAfter);
      return;
    }

    if (tokenBefore?.type === 'Comma') {
      yield fixer.remove(tokenBefore);
    }
    yield fixer.remove(node);
  };
