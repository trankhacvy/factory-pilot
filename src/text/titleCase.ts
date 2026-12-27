/** Upper-cases the first character of each whitespace-separated word. */
export function titleCase(text: string): string {
  return text.replace(
    /(^|\s)(\S)/gu,
    (_match, lead: string, first: string) => lead + first.toUpperCase(),
  );
}
