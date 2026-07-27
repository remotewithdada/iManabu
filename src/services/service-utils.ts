import { ConflictError, NotFoundError, ValidationError } from "../errors";

/** Returns a required entity or throws the standard not-found error. */
export function requireEntity<T>(value: T | null, label: string): T {
  if (value === null) throw new NotFoundError(`${label} not found`);
  return value;
}

/** Rejects mutation of a soft-archived entity. */
export function rejectArchived(entity: { archivedAt: string | null }, label: string): void {
  if (entity.archivedAt) throw new ConflictError(`${label} is archived and read-only`);
}

/** Validates a positive whole-number class-credit amount. */
export function requireCredits(credits: number): void {
  if (!Number.isInteger(credits) || credits <= 0) throw new ValidationError("Credits must be a positive integer");
}

/** Current UTC timestamp used by the in-memory business implementation. */
export const nowIso = (): string => new Date().toISOString();
