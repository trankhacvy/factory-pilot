const LINE_BREAK = "\n";
const CRLF = "\r\n";
const CARRIAGE_RETURN = "\r";

/**
 * Returns the last line of `text`. One trailing line break is ignored,
 * and a trailing carriage return is removed, so CRLF text works.
 * An empty text returns "".
 */
export function lastLine(text: string): string {
  const body = text.endsWith(CRLF)
    ? text.slice(0, -CRLF.length)
    : text.endsWith(LINE_BREAK)
      ? text.slice(0, -LINE_BREAK.length)
      : text;
  const line = body.split(LINE_BREAK).at(-1) ?? "";
  return line.endsWith(CARRIAGE_RETURN) ? line.slice(0, -CARRIAGE_RETURN.length) : line;
}
