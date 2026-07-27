import { AppError } from "./AppError";

/** Error raised when an architecture contract intentionally has no implementation yet. */
export class NotImplementedError extends AppError {
  constructor(operation: string) {
    super(`${operation} is not implemented`, "NOT_IMPLEMENTED");
  }
}
