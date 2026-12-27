const TAG_PATTERN = /<[^<>]*>/g;

export function stripTags(text: string): string {
  return text.replace(TAG_PATTERN, "");
}
