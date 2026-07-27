/** Returns whether an unknown value is a plain record-like object. */
export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Safely narrows an unknown value to a record or returns null. */
export function parseObject(value: unknown): Record<string, unknown> | null {
  return isRecord(value) ? value : null;
}

