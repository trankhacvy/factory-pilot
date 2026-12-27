const MASK = "*";

/** Hides every character of the local part except the first. Text without "@" is fully hidden. */
export function maskEmail(text: string): string {
  const at = text.indexOf("@");

  if (at === -1) {
    return MASK.repeat(text.length);
  }

  const local = text.slice(0, at);
  const domain = text.slice(at);

  return local.slice(0, 1) + MASK.repeat(Math.max(local.length - 1, 0)) + domain;
}
