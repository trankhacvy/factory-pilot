const LINE_BREAK = "\n";

/** Trims leading and trailing whitespace from each line. Line breaks are kept. */
export function trimLines(text: string): string {
  return text
    .split(LINE_BREAK)
    .map((line) => line.trim())
    .join(LINE_BREAK);
}
