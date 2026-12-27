const WHITESPACE = /\s+/;

/** Counts the words in a text. A word is a run of non-whitespace characters. */
export function countWords(text: string): number {
  return text.split(WHITESPACE).filter((word) => word.length > 0).length;
}
