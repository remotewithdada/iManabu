/** An ISO-8601 UTC date-time string. */
export type IsoDateTimeString = string;

/** An ISO calendar date in `YYYY-MM-DD` form. */
export type IsoDateString = string;

/** Fields shared by mutable operational records. */
export interface AuditedEntity {
  createdAt: IsoDateTimeString;
  createdBy: string;
  updatedAt: IsoDateTimeString;
  updatedBy: string;
  version: number;
  archivedAt: IsoDateTimeString | null;
}

/** Input used to update an entity under optimistic concurrency. */
export interface VersionedUpdate<T> {
  expectedVersion: number;
  changes: Partial<T>;
}

