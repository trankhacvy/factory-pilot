const SEPARATOR = "-";
const NOT_A_WORD = /[^\p{L}\p{N}]+/u;

export function slugify(text: string): string {
  return text.toLowerCase().split(NOT_A_WORD).filter(Boolean).join(SEPARATOR);
}
