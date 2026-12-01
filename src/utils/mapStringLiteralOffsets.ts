/**
 * Maps offsets in a string literal's value to offsets in its source, taking escapes into account.
 * @param raw The source of the string literal, including its quotes
 * @param value The decoded string, without escapes
 * @returns Source offsets of the value's characters and end, or `undefined` if they can't be mapped
 */
export const mapStringLiteralOffsets = (raw: string, value: string): number[] | undefined => {
  const offsets: number[] = [];
  let index = 1;

  while (index < raw.length - 1) {
    offsets.push(index);

    if (raw[index] === '\\') {
      index += raw[index + 1] === 'u' ? 6 : 2;
    } else {
      index += 1;
    }
  }

  offsets.push(raw.length - 1);

  // Other escapes, e.g. JSON5's line continuations, aren't supported
  return offsets.length === value.length + 1 ? offsets : undefined;
};
