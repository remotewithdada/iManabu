import type { IsoDateTimeString } from "./common";

/** Processing states for reliable automation work. */
export type OutboxStatus = "pending" | "processing" | "succeeded" | "failed";

/** Reliable integration or automation event queued after a source mutation. */
export interface Outbox {
  eventId: string;
  eventType: string;
  entityType: string;
  entityId: string;
  payloadVersion: number;
  payloadMinimal: Readonly<Record<string, unknown>>;
  status: OutboxStatus;
  availableAt: IsoDateTimeString;
  attemptCount: number;
  lastAttemptAt: IsoDateTimeString | null;
  lastErrorCode: string | null;
  processedAt: IsoDateTimeString | null;
  idempotencyKey: string;
  createdAt: IsoDateTimeString;
}

