/** Trims a string and collapses internal whitespace. */
export function normalizeWhitespace(value: string): string {
  return value.trim().replace(/\s+/g, " ");
}

/** Returns a lowercase, whitespace-trimmed email for comparison. */
export function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

