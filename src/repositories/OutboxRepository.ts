import type { Outbox } from "../types";

/** Persistence boundary for reliable, idempotent domain-event delivery. */
export interface OutboxRepository {
  findByIdempotencyKey(key: string): Promise<Outbox | null>;
  append(event: Omit<Outbox, "eventId" | "createdAt" | "status" | "attemptCount" | "lastAttemptAt" | "lastErrorCode" | "processedAt">): Promise<Outbox>;
}
