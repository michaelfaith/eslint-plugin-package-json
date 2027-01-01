import type { AST } from 'jsonc-eslint-parser';

export const isJSONStringLiteral = (node: AST.JSONNode): node is AST.JSONStringLiteral => {
  return node.type === 'JSONLiteral' && typeof node.value === 'string';
};
