import { AppError } from "./AppError";
/** Error raised when an authorized lookup cannot find a record. */
export class NotFoundError extends AppError {
  constructor(message = "Record not found", cause?: unknown) { super(message, "NOT_FOUND", cause); }
}
