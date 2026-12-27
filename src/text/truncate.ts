const ELLIPSIS = "...";

export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) {
    return text;
  }
  if (maxLength < ELLIPSIS.length) {
    return text.slice(0, Math.max(0, maxLength));
  }
  return text.slice(0, maxLength - ELLIPSIS.length) + ELLIPSIS;
}
