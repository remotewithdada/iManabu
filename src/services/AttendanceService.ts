import { ConflictError, ValidationError } from "../errors";
import type { UnitOfWork } from "../lib";
import type { AttendanceRepository, BalanceLedgerRepository, ClassSessionRepository, EnrollmentRepository, OutboxRepository } from "../repositories";
import type { Attendance, AttendanceRate, AttendanceSummary } from "../types";
import { BaseService } from "./BaseService";
import { nowIso, rejectArchived, requireEntity } from "./service-utils";

/** One attendance decision in a bulk operation. */
export interface BulkAttendanceItem { enrollmentId: string; status: Attendance["status"]; notes?: string; }
/** Persistence ports required for attendance rules and future charge reconciliation. */
export interface AttendanceServiceDependencies { attendance: AttendanceRepository; sessions: ClassSessionRepository; enrollments: EnrollmentRepository; balanceLedger: BalanceLedgerRepository; outbox: OutboxRepository; unitOfWork: UnitOfWork; }

/** Implements official attendance, finalization, correction, and reporting rules. */
export class AttendanceService extends BaseService {
  constructor(private readonly dependencies: AttendanceServiceDependencies) { super(); }

  /** Marks an eligible student present, upserting the unique session/enrollment record. */
  markPresent(sessionId: string, enrollmentId: string): Promise<Attendance> { return this.mark(sessionId, enrollmentId, "present"); }
  /** Marks an eligible student absent without making the record chargeable. */
  markAbsent(sessionId: string, enrollmentId: string): Promise<Attendance> { return this.mark(sessionId, enrollmentId, "absent"); }
  /** Marks an eligible student excused and excluded from the default rate denominator. */
  markExcused(sessionId: string, enrollmentId: string): Promise<Attendance> { return this.mark(sessionId, enrollmentId, "excused"); }

  /** Validates and applies an entire roster atomically; duplicate enrollments are rejected. */
  async bulkAttendance(sessionId: string, items: readonly BulkAttendanceItem[]): Promise<AttendanceSummary> {
    if (new Set(items.map((item) => item.enrollmentId)).size !== items.length) throw new ValidationError("Bulk attendance contains duplicate enrollments");
    this.dependencies.unitOfWork.begin();
    try {
      for (const item of items) await this.mark(sessionId, item.enrollmentId, item.status, item.notes);
      const result = this.summarize(sessionId, await this.dependencies.attendance.findBySessionId(sessionId));
      this.dependencies.unitOfWork.commit(); return result;
    } catch (error) { this.dependencies.unitOfWork.rollback(); throw error; }
  }

  /** Finalizes every resolved roster record and locks attendance on a non-archived session. */
  async confirmAttendance(sessionId: string, confirmedBy: string): Promise<AttendanceSummary> {
    const session = requireEntity(await this.dependencies.sessions.findById(sessionId), "Session"); rejectArchived(session, "Session");
    const records = await this.dependencies.attendance.findBySessionId(sessionId);
    if (records.length === 0 || records.some((item) => item.status === "expected")) throw new ConflictError("All expected attendance must be resolved before confirmation");
    this.dependencies.unitOfWork.begin();
    try {
      const timestamp = nowIso(); const finalized: Attendance[] = [];
      for (const record of records) finalized.push(await this.dependencies.attendance.update(record.attendanceId, { expectedVersion: record.version, changes: { confirmedAt: timestamp, confirmedBy, chargeDecision: record.status === "present" ? "charge" : "no_charge" } }));
      await this.dependencies.sessions.update(sessionId, { expectedVersion: session.version, changes: { attendanceLockedAt: timestamp } });
      await this.dependencies.outbox.append({ eventType: "attendance.confirmed", entityType: "class_session", entityId: sessionId, payloadVersion: 1, payloadMinimal: { sessionId, confirmedBy, attendanceIds: finalized.map((item) => item.attendanceId) }, availableAt: timestamp, idempotencyKey: `attendance-confirmed:${sessionId}:${session.version}` });
      this.dependencies.unitOfWork.commit(); return this.summarize(sessionId, finalized, true);
    } catch (error) { this.dependencies.unitOfWork.rollback(); throw error; }
  }

  /** Reopens finalized attendance only while the owning session is not archived. */
  async reopenAttendance(sessionId: string, reason: string): Promise<AttendanceSummary> {
    if (!reason.trim()) throw new ValidationError("A reopen reason is required");
    const session = requireEntity(await this.dependencies.sessions.findById(sessionId), "Session"); rejectArchived(session, "Session");
    const records = await this.dependencies.attendance.findBySessionId(sessionId);
    this.dependencies.unitOfWork.begin();
    try {
      const reopened: Attendance[] = [];
      for (const record of records) reopened.push(await this.dependencies.attendance.update(record.attendanceId, { expectedVersion: record.version, changes: { confirmedAt: null, confirmedBy: null, chargeDecision: "pending", notes: record.notes ? `${record.notes}\nReopened: ${reason}` : `Reopened: ${reason}` } }));
      await this.dependencies.sessions.update(sessionId, { expectedVersion: session.version, changes: { attendanceLockedAt: null } });
      this.dependencies.unitOfWork.commit(); return this.summarize(sessionId, reopened, false);
    } catch (error) { this.dependencies.unitOfWork.rollback(); throw error; }
  }

  /** Returns official attendance history for one student. */
  getAttendanceHistory(studentId: string): Promise<readonly Attendance[]> { return this.dependencies.attendance.findByStudentId(studentId); }

  /** Calculates present/late over present/late/absent/no-show; excused and cancelled are excluded. */
  async calculateAttendanceRate(studentId: string): Promise<AttendanceRate> {
    const records = await this.dependencies.attendance.findByStudentId(studentId);
    const attended = records.filter((item) => item.status === "present" || item.status === "late").length;
    const eligible = records.filter((item) => ["present", "late", "absent", "no_show"].includes(item.status)).length;
    return { attended, eligible, percentage: eligible === 0 ? 0 : (attended / eligible) * 100 };
  }

  private async mark(sessionId: string, enrollmentId: string, status: Attendance["status"], notes?: string): Promise<Attendance> {
    const session = requireEntity(await this.dependencies.sessions.findById(sessionId), "Session"); rejectArchived(session, "Session");
    if (session.status === "completed" || session.status === "archived" || session.cancelledAt) throw new ConflictError("Attendance cannot be marked for a terminal session");
    const enrollment = requireEntity(await this.dependencies.enrollments.findById(enrollmentId), "Enrollment"); rejectArchived(enrollment, "Enrollment");
    if (enrollment.courseId !== session.courseId || enrollment.status !== "active") throw new ConflictError("Enrollment is not eligible for this session");
    const existing = await this.dependencies.attendance.findBySessionAndEnrollment(sessionId, enrollmentId);
    if (existing) return this.dependencies.attendance.update(existing.attendanceId, { expectedVersion: existing.version, changes: { status, notes: notes ?? existing.notes, source: "teacher", chargeDecision: "pending" } });
    return this.dependencies.attendance.create({ sessionId, enrollmentId, studentId: enrollment.studentId, status, joinedAt: null, leftAt: null, minutesAttended: null, source: "teacher", confirmedBy: null, confirmedAt: null, chargeDecision: "pending", notes: notes ?? null, correctionOfAttendanceId: null });
  }

  private summarize(sessionId: string, records: readonly Attendance[], finalized = records.every((item) => item.confirmedAt !== null)): AttendanceSummary {
    const count = (status: Attendance["status"]) => records.filter((item) => item.status === status).length;
    return { sessionId, total: records.length, expected: count("expected"), present: count("present"), late: count("late"), absent: count("absent"), excused: count("excused"), noShow: count("no_show"), cancelled: count("cancelled"), finalized, records };
  }
}
