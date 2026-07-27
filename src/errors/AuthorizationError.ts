import { AppError } from "./AppError";
/** Error raised when a caller lacks permission. */
export class AuthorizationError extends AppError {
  constructor(message = "Permission denied", cause?: unknown) { super(message, "FORBIDDEN", cause); }
}
