const PAD_CHAR = "0";

export function padCode(value: number | string, width: number): string {
  return String(value).padStart(width, PAD_CHAR);
}
