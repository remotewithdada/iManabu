import { ConflictError } from "../errors";
import type { BalanceLedgerRepository, EnrollmentRepository, OutboxRepository } from "../repositories";
import type { Enrollment, EnrollmentSummary } from "../types";
import { BaseService } from "./BaseService";
import { nowIso, rejectArchived, requireCredits, requireEntity } from "./service-utils";

/** Information required for an idempotent class-credit ledger event. */
export interface CreditOperationInput { credits: number; reason: string; sourceType: string; sourceId: string; requestId: string; }
/** Persistence ports required for enrollment lifecycle and ledger operations. */
export interface EnrollmentServiceDependencies { enrollments: EnrollmentRepository; balanceLedger: BalanceLedgerRepository; outbox: OutboxRepository; }

/** Implements enrollment lifecycle and append-only class-credit rules. */
export class EnrollmentService extends BaseService {
  constructor(private readonly dependencies: EnrollmentServiceDependencies) { super(); }
  /** Adds purchased credits as one idempotent positive ledger event. */
  purchasePackage(enrollmentId: string, input: CreditOperationInput): Promise<EnrollmentSummary> { return this.applyCredit(enrollmentId, input, "purchase", 1); }
  /** Deducts credits once for a unique source and rejects insufficient balance. */
  deductCredit(enrollmentId: string, input: CreditOperationInput): Promise<EnrollmentSummary> { return this.applyCredit(enrollmentId, input, "attendance_charge", -1); }
  /** Restores credits through a positive refund event without editing history. */
  refundCredit(enrollmentId: string, input: CreditOperationInput): Promise<EnrollmentSummary> { return this.applyCredit(enrollmentId, input, "refund", 1); }
  /** Adds discretionary credits as an audited manual adjustment. */
  addBonusCredit(enrollmentId: string, input: CreditOperationInput): Promise<EnrollmentSummary> { return this.applyCredit(enrollmentId, input, "manual_adjustment", 1); }
  /** Pauses an active enrollment without changing ledger-derived balance. */
  async freezeEnrollment(id: string, expectedVersion: number): Promise<Enrollment> { const item = requireEntity(await this.dependencies.enrollments.findById(id), "Enrollment"); rejectArchived(item, "Enrollment"); if (item.status !== "active") throw new ConflictError("Only active enrollments can be frozen"); return this.dependencies.enrollments.update(id, { expectedVersion, changes: { status: "paused" } }); }
  /** Reactivates a paused enrollment; terminal states remain terminal. */
  async reactivateEnrollment(id: string, expectedVersion: number): Promise<Enrollment> { const item = requireEntity(await this.dependencies.enrollments.findById(id), "Enrollment"); rejectArchived(item, "Enrollment"); if (item.status !== "paused") throw new ConflictError("Only paused enrollments can be reactivated"); return this.dependencies.enrollments.update(id, { expectedVersion, changes: { status: "active" } }); }
  /** Derives remaining credits from initial credits plus every ledger delta. */
  async getRemainingCredits(id: string): Promise<EnrollmentSummary> { const enrollment = requireEntity(await this.dependencies.enrollments.findById(id), "Enrollment"); const ledger = await this.dependencies.balanceLedger.findByEnrollmentId(id); const ledgerDelta = ledger.reduce((sum, item) => sum + item.deltaClasses, 0); return { enrollmentId: id, studentId: enrollment.studentId, status: enrollment.status, initialCredits: enrollment.initialClassCredits, ledgerDelta, remainingCredits: enrollment.initialClassCredits + ledgerDelta }; }

  private async applyCredit(enrollmentId: string, input: CreditOperationInput, kind: "purchase" | "attendance_charge" | "refund" | "manual_adjustment", sign: 1 | -1): Promise<EnrollmentSummary> {
    requireCredits(input.credits); const enrollment = requireEntity(await this.dependencies.enrollments.findById(enrollmentId), "Enrollment"); rejectArchived(enrollment, "Enrollment");
    if (enrollment.status !== "active" && kind === "attendance_charge") throw new ConflictError("Only active enrollments can be charged");
    const existing = await this.dependencies.balanceLedger.findBySource(input.sourceType, input.sourceId); if (existing) return this.getRemainingCredits(enrollmentId);
    if (sign < 0 && (await this.getRemainingCredits(enrollmentId)).remainingCredits < input.credits) throw new ConflictError("Insufficient class credits");
    const event = await this.dependencies.balanceLedger.append({ enrollmentId, studentId: enrollment.studentId, deltaClasses: sign * input.credits, eventKind: kind, sourceType: input.sourceType, sourceId: input.sourceId, effectiveAt: nowIso(), reason: input.reason, reversalOfEventId: null, requestId: input.requestId });
    await this.dependencies.outbox.append({ eventType: sign < 0 ? "credits.deducted" : "credits.adjusted", entityType: "enrollment", entityId: enrollmentId, payloadVersion: 1, payloadMinimal: { balanceEventId: event.balanceEventId, enrollmentId, studentId: enrollment.studentId, credits: input.credits, deltaClasses: event.deltaClasses }, availableAt: nowIso(), idempotencyKey: `ledger:${event.balanceEventId}` });
    return this.getRemainingCredits(enrollmentId);
  }
}
