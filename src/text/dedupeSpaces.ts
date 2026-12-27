const RUN_OF_SPACES = / +/g;

/** Replaces each run of two or more ASCII spaces with a single space. */
export function dedupeSpaces(text: string): string {
  return text.replace(RUN_OF_SPACES, " ");
}
