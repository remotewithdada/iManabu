import type { IsoDateTimeString } from "./common";

/** Security-relevant or important business mutation record. */
export interface AuditLog {
  auditId: string;
  requestId: string;
  actorType: string;
  actorId: string;
  action: string;
  entityType: string;
  entityId: string;
  occurredAt: IsoDateTimeString;
  reason: string | null;
  beforeSummary: Readonly<Record<string, unknown>> | null;
  afterSummary: Readonly<Record<string, unknown>> | null;
  ipHash: string | null;
  result: string;
  errorCode: string | null;
}

