import { describe, expect, it } from 'vitest';

import { mapStringLiteralOffsets } from './mapStringLiteralOffsets.ts';

describe(mapStringLiteralOffsets, () => {
  it('maps a string without escapes one to one, after the opening quote', () => {
    expect(mapStringLiteralOffsets('"rm x"', 'rm x')).toEqual([1, 2, 3, 4, 5]);
  });

  it('maps an empty string to its closing quote', () => {
    expect(mapStringLiteralOffsets('""', '')).toEqual([1]);
  });

  it('accounts for two-character escapes', () => {
    expect(mapStringLiteralOffsets(String.raw`"a\"b\\c\nd"`, 'a"b\\c\nd')).toEqual([
      1, 2, 4, 5, 7, 8, 10, 11,
    ]);
  });

  it('accounts for unicode escapes', () => {
    expect(mapStringLiteralOffsets(String.raw`"\u0072m"`, 'rm')).toEqual([1, 7, 8]);
  });

  it('maps each code unit of characters outside the BMP', () => {
    expect(mapStringLiteralOffsets('"😀x"', '😀x')).toEqual([1, 2, 3, 4]);
  });

  it('maps surrogate pairs written as unicode escapes', () => {
    expect(mapStringLiteralOffsets(String.raw`"\ud83d\ude00x"`, '😀x')).toEqual([1, 7, 13, 14]);
  });

  it('supports single-quoted strings', () => {
    expect(mapStringLiteralOffsets(String.raw`'a\'b'`, "a'b")).toEqual([1, 2, 4, 5]);
  });

  it("returns undefined when the source doesn't match the value", () => {
    // e.g. a JSON5 line continuation, which doesn't produce a character
    expect(mapStringLiteralOffsets('"a\\\nb"', 'ab')).toBeUndefined();
  });
});
