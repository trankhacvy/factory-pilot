const MIN_SIZE = 1;

/** Cuts a text into consecutive parts of at most `size` UTF-16 code units. */
export function chunkText(text: string, size: number): string[] {
  if (!Number.isInteger(size) || size < MIN_SIZE) {
    throw new RangeError(`size must be an integer of at least ${MIN_SIZE}, got ${size}`);
  }

  const parts: string[] = [];
  for (let start = 0; start < text.length; start += size) {
    parts.push(text.slice(start, start + size));
  }

  return parts;
}
