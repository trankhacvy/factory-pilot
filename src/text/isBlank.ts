// White space is whatever String.prototype.trim() removes (spaces, tabs, line breaks, NBSP, BOM).
export function isBlank(text: string): boolean {
  return text.trim() === "";
}
