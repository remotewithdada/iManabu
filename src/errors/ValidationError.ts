import { AppError } from "./AppError";
/** Error raised when input fails validation. */
export class ValidationError extends AppError {
  constructor(message = "Validation failed", cause?: unknown) { super(message, "VALIDATION_ERROR", cause); }
}
