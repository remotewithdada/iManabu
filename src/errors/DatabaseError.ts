import { AppError } from "./AppError";
/** Error raised at a database-provider boundary. */
export class DatabaseError extends AppError {
  constructor(message = "Database operation failed", cause?: unknown) { super(message, "DATABASE_ERROR", cause); }
}
