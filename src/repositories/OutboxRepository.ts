import type { Outbox } from "../types";

/** Persistence boundary for reliable, idempotent domain-event delivery. */
export interface OutboxRepository {
  findByIdempotencyKey(key: string): Promise<Outbox | null>;
  /** Returns outbox records in insertion order for processing and reconciliation. */
  findAll(): Promise<readonly Outbox[]>;
  append(event: Omit<Outbox, "eventId" | "createdAt" | "status" | "attemptCount" | "lastAttemptAt" | "lastErrorCode" | "processedAt">): Promise<Outbox>;
}
