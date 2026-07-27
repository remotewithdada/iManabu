import { AppError } from "./AppError";
/** Error raised when a caller has no valid identity. */
export class AuthenticationError extends AppError {
  constructor(message = "Authentication required", cause?: unknown) { super(message, "UNAUTHENTICATED", cause); }
}
