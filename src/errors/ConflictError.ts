import { AppError } from "./AppError";
/** Error raised for stale versions or conflicting state. */
export class ConflictError extends AppError {
  constructor(message = "The record has changed", cause?: unknown) { super(message, "CONFLICT", cause); }
}
