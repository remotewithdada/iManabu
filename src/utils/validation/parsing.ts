import type { Result } from "../../types";

/** Safely parses JSON and returns a typed result instead of throwing. */
export function safeParseJson(value: string): Result<unknown, SyntaxError> {
  try {
    return { ok: true, value: JSON.parse(value) as unknown };
  } catch (error) {
    return { ok: false, error: error instanceof SyntaxError ? error : new SyntaxError("Invalid JSON") };
  }
}

