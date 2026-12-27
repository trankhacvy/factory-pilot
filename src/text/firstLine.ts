const LINE_BREAK = /\r?\n/;

export function firstLine(text: string): string {
  return text.split(LINE_BREAK)[0] ?? "";
}
