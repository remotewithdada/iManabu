/** Generic success/failure result without exceptions. */
export type Result<T, E = Error> =
  | { ok: true; value: T }
  | { ok: false; error: E };

/** Service-layer result with a stable application error shape. */
export type ServiceResult<T> = Result<T, { code: string; message: string }>;

/** Outcome from one or more validation rules. */
export interface ValidationResult {
  valid: boolean;
  errors: readonly string[];
}

