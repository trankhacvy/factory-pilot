const WORD_SEPARATOR = /\s+/;

/** The upper case first letter of each word, joined with no separator. */
export function initials(text: string): string {
  return text
    .split(WORD_SEPARATOR)
    .filter((word) => word !== "")
    .map((word) => word.charAt(0).toUpperCase())
    .join("");
}
