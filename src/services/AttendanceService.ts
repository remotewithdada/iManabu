import type { AttendanceRepository, BalanceLedgerRepository, ClassSessionRepository, OutboxRepository } from "../repositories";
import type { Attendance, AttendanceRate, AttendanceSummary } from "../types";
import { BaseService } from "./BaseService";

/** One attendance decision in a bulk operation. */
export interface BulkAttendanceItem {
  enrollmentId: string;
  status: Attendance["status"];
  notes?: string;
}

/** Persistence ports required for attendance rules and future charge reconciliation. */
export interface AttendanceServiceDependencies {
  attendance: AttendanceRepository;
  sessions: ClassSessionRepository;
  balanceLedger: BalanceLedgerRepository;
  outbox: OutboxRepository;
}

/** Defines official attendance, finalization, correction, and reporting contracts. */
export class AttendanceService extends BaseService {
  /** Creates the contract with replaceable persistence dependencies. */
  constructor(private readonly dependencies: AttendanceServiceDependencies) { super(); }

  /**
   * Marks one eligible enrollment present for a session.
   * @param sessionId Class Session ID.
   * @param enrollmentId Eligible Enrollment ID.
   * @returns The upserted Attendance record.
   * @remarks Repeating a Lesson still creates Attendance for the new session; future implementation uses the unique session/enrollment repository lookup and update/create.
   */
  markPresent(_sessionId: string, _enrollmentId: string): Promise<Attendance> { return this.pending("AttendanceService.markPresent"); }

  /**
   * Marks one eligible enrollment absent.
   * @param sessionId Class Session ID.
   * @param enrollmentId Eligible Enrollment ID.
   * @returns The upserted Attendance record.
   * @remarks Absence is not chargeable under the Portal v1 completion rule; future implementation persists through `AttendanceRepository`.
   */
  markAbsent(_sessionId: string, _enrollmentId: string): Promise<Attendance> { return this.pending("AttendanceService.markAbsent"); }

  /**
   * Marks one eligible enrollment excused.
   * @param sessionId Class Session ID.
   * @param enrollmentId Eligible Enrollment ID.
   * @returns The upserted Attendance record.
   * @remarks Excused records remain in history and are excluded from the default attendance-rate denominator.
   */
  markExcused(_sessionId: string, _enrollmentId: string): Promise<Attendance> { return this.pending("AttendanceService.markExcused"); }

  /**
   * Applies a validated attendance roster as one logical operation.
   * @param sessionId Class Session ID.
   * @param items Enrollment decisions; duplicate enrollment IDs are invalid.
   * @returns A current session Attendance summary.
   * @remarks The full batch is validated before writes; future implementation uses repository upserts and avoids partial success unless explicitly introduced later.
   */
  bulkAttendance(_sessionId: string, _items: readonly BulkAttendanceItem[]): Promise<AttendanceSummary> { return this.pending("AttendanceService.bulkAttendance"); }

  /**
   * Finalizes official attendance for a non-archived session.
   * @param sessionId Session whose roster is confirmed.
   * @param confirmedBy Teacher/administrator actor ID.
   * @returns Finalized attendance counts and records.
   * @remarks All expected decisions must be resolved; future implementation locks attendance, updates records, and appends `AttendanceConfirmed` to the outbox. Credit deduction remains coordinated by session completion.
   */
  confirmAttendance(_sessionId: string, _confirmedBy: string): Promise<AttendanceSummary> { return this.pending("AttendanceService.confirmAttendance"); }

  /**
   * Reopens confirmed attendance for an audited correction.
   * @param sessionId Session to reopen.
   * @param reason Required correction reason.
   * @returns The reopened roster summary.
   * @remarks Teachers may reopen only before archive; archived sessions are read-only. Future implementation checks the session, unlocks attendance, and later reconciles any ledger reversal.
   */
  reopenAttendance(_sessionId: string, _reason: string): Promise<AttendanceSummary> { return this.pending("AttendanceService.reopenAttendance"); }

  /**
   * Returns a student's official attendance history.
   * @param studentId Student ID.
   * @returns Chronological Attendance records.
   * @remarks Future implementation delegates to the bounded student query on `AttendanceRepository`.
   */
  getAttendanceHistory(_studentId: string): Promise<readonly Attendance[]> { return this.pending("AttendanceService.getAttendanceHistory"); }

  /**
   * Calculates attendance rate from official history.
   * @param studentId Student ID.
   * @returns Attended count, eligible count, and percentage.
   * @remarks Present and late count as attended; expected, excused, and cancelled are excluded from the denominator. Future implementation reads official history and performs a pure calculation.
   */
  calculateAttendanceRate(_studentId: string): Promise<AttendanceRate> { return this.pending("AttendanceService.calculateAttendanceRate"); }
}
