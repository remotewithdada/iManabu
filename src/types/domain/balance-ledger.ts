import type { IsoDateTimeString } from "./common";

/** Reasons a class-credit balance can change. */
export type BalanceEventKind =
  | "purchase"
  | "attendance_charge"
  | "refund"
  | "transfer_in"
  | "transfer_out"
  | "manual_adjustment"
  | "reversal";

/** Append-only class-credit balance event. */
export interface BalanceLedger {
  balanceEventId: string;
  enrollmentId: string;
  studentId: string;
  deltaClasses: number;
  eventKind: BalanceEventKind;
  sourceType: string;
  sourceId: string;
  effectiveAt: IsoDateTimeString;
  reason: string;
  reversalOfEventId: string | null;
  requestId: string;
  createdAt: IsoDateTimeString;
  createdBy: string;
}

