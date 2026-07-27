import { AppError } from "./AppError";
/** Safe wrapper for an error whose type is not recognized. */
export class UnknownError extends AppError {
  constructor(message = "An unexpected error occurred", cause?: unknown) { super(message, "UNKNOWN_ERROR", cause); }
}
