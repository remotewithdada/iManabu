import type { BalanceLedgerRepository, EnrollmentRepository, OutboxRepository } from "../repositories";
import type { Enrollment, EnrollmentSummary } from "../types";
import { BaseService } from "./BaseService";

/** Information required for an idempotent class-credit ledger event. */
export interface CreditOperationInput {
  credits: number;
  reason: string;
  sourceType: string;
  sourceId: string;
  requestId: string;
}

/** Persistence ports required for enrollment lifecycle and ledger operations. */
export interface EnrollmentServiceDependencies {
  enrollments: EnrollmentRepository;
  balanceLedger: BalanceLedgerRepository;
  outbox: OutboxRepository;
}

/** Defines enrollment lifecycle and append-only class-credit business contracts. */
export class EnrollmentService extends BaseService {
  /** Creates the contract with injected enrollment, ledger, and outbox ports. */
  constructor(private readonly dependencies: EnrollmentServiceDependencies) { super(); }

  /**
   * Adds purchased class credits to an enrollment ledger.
   * @param enrollmentId Enrollment receiving credits.
   * @param input Positive credit count, reason, source, and idempotency request ID.
   * @returns Ledger-derived enrollment summary.
   * @remarks Credits must be positive and currency/payment handling is outside this contract; future implementation appends one `purchase` event and recalculates from the complete ledger.
   */
  purchasePackage(_enrollmentId: string, _input: CreditOperationInput): Promise<EnrollmentSummary> { return this.pending("EnrollmentService.purchasePackage"); }

  /**
   * Deducts class credit for an eligible business event.
   * @param enrollmentId Enrollment charged.
   * @param input Positive credit count and unique source metadata.
   * @returns Ledger-derived enrollment summary.
   * @remarks Session completion deducts one credit only for present students; duplicate source/idempotency keys cannot double-charge. Future implementation appends `attendance_charge` to the ledger.
   */
  deductCredit(_enrollmentId: string, _input: CreditOperationInput): Promise<EnrollmentSummary> { return this.pending("EnrollmentService.deductCredit"); }

  /**
   * Restores credits through an explicit refund ledger event.
   * @param enrollmentId Enrollment receiving the refund.
   * @param input Positive credit count and traceable source/reason.
   * @returns Ledger-derived enrollment summary.
   * @remarks Existing events are never edited; future implementation appends `refund` and emits an outbox event.
   */
  refundCredit(_enrollmentId: string, _input: CreditOperationInput): Promise<EnrollmentSummary> { return this.pending("EnrollmentService.refundCredit"); }

  /**
   * Awards discretionary class credits with an audit reason.
   * @param enrollmentId Enrollment receiving bonus credits.
   * @param input Positive credit count and administrative source metadata.
   * @returns Ledger-derived enrollment summary.
   * @remarks Future implementation appends `manual_adjustment`; it never mutates a stored remaining-balance field.
   */
  addBonusCredit(_enrollmentId: string, _input: CreditOperationInput): Promise<EnrollmentSummary> { return this.pending("EnrollmentService.addBonusCredit"); }

  /**
   * Pauses an active enrollment without changing its ledger.
   * @param enrollmentId Enrollment to freeze.
   * @param expectedVersion Caller-observed version.
   * @returns Paused Enrollment.
   * @remarks Future implementation validates active state and updates `EnrollmentRepository`; credits remain derivable and intact.
   */
  freezeEnrollment(_enrollmentId: string, _expectedVersion: number): Promise<Enrollment> { return this.pending("EnrollmentService.freezeEnrollment"); }

  /**
   * Returns a paused enrollment to active service.
   * @param enrollmentId Enrollment to reactivate.
   * @param expectedVersion Caller-observed version.
   * @returns Active Enrollment.
   * @remarks Cancelled, completed, or archived enrollments cannot be reactivated through this command; future implementation updates the enrollment repository.
   */
  reactivateEnrollment(_enrollmentId: string, _expectedVersion: number): Promise<Enrollment> { return this.pending("EnrollmentService.reactivateEnrollment"); }

  /**
   * Calculates remaining credits from opening credits plus every ledger delta.
   * @param enrollmentId Enrollment to summarize.
   * @returns Lifecycle and calculated balance details.
   * @remarks Future implementation reads the Enrollment and its complete Balance Ledger; no editable balance column is consulted.
   */
  getRemainingCredits(_enrollmentId: string): Promise<EnrollmentSummary> { return this.pending("EnrollmentService.getRemainingCredits"); }
}
