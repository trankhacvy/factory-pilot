const NEWLINE = "\n";

/** Counts the lines in a text. An empty text has no lines; a final line without a newline still counts. */
export function countLines(text: string): number {
  if (text === "") {
    return 0;
  }

  const newlines = text.split(NEWLINE).length - 1;

  return text.endsWith(NEWLINE) ? newlines : newlines + 1;
}
