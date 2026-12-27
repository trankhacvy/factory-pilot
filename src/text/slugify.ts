const WORD_BREAK = /[^\p{L}\p{M}\p{N}]+/gu;
const EDGE_DASHES = /^-+|-+$/g;

export function slugify(text: string): string {
  return text.toLowerCase().replace(WORD_BREAK, "-").replace(EDGE_DASHES, "");
}
