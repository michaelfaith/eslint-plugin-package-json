import type { Rule } from 'eslint';
import type { AST } from 'jsonc-eslint-parser';

/**
 * Given an object property or array element, create a fixer function that can be
 * provided to a report descriptor, which removes that node along with the comma
 * that's no longer necessary. That's the trailing comma, if there is one, or
 * the preceding comma if the node is last in its object / array.
 */
export const fixRemoveLegacyNode = (context: Rule.RuleContext, node: AST.JSONNode) =>
  function* (fixer: Rule.RuleFixer): Generator<Rule.Fix, void> {
    const tokenBefore = context.sourceCode.getTokenBefore(node);
    const tokenAfter = context.sourceCode.getTokenAfter(node);

    if (tokenAfter?.value === ',') {
      yield fixer.remove(node);
      yield fixer.remove(tokenAfter);
      return;
    }

    if (tokenBefore?.value === ',') {
      yield fixer.remove(tokenBefore);
    }
    yield fixer.remove(node);
  };
