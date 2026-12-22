import type { AST } from 'jsonc-eslint-parser';

export const isJSONStringLiteral = (node: AST.JSONNode): node is AST.JSONStringLiteral => {
  return node.type === 'JSONLiteral' && typeof node.value === 'string';
};

export const isJSONStringLiteralArray = (
  node: (AST.JSONExpression | null)[],
): node is AST.JSONStringLiteral[] => {
  return node.every(
    (element) => element?.type === 'JSONLiteral' && typeof element.value === 'string',
  );
};
