import type { BalanceLedger } from "../types";

/** Append-only persistence boundary for class-credit events and balance calculation. */
export interface BalanceLedgerRepository {
  findById(id: string): Promise<BalanceLedger | null>;
  findByEnrollmentId(enrollmentId: string): Promise<readonly BalanceLedger[]>;
  findBySource(sourceType: string, sourceId: string): Promise<BalanceLedger | null>;
  append(event: Omit<BalanceLedger, "balanceEventId" | "createdAt" | "createdBy">): Promise<BalanceLedger>;
}
