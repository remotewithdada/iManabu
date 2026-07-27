import { ConflictError, ValidationError } from "../errors";
import type { UnitOfWork } from "../lib";
import type { AttendanceRepository, BalanceLedgerRepository, ClassSessionRepository, CreateEntityInput, EnrollmentRepository, LessonRepository, OutboxRepository, ProgressRepository, UpdateEntityInput } from "../repositories";
import type { Attendance, AttendanceSummary, ClassSession, Lesson, LessonCompletionResult, PortalDomainEvent, Progress } from "../types";
import { BaseService } from "./BaseService";
import { nowIso, rejectArchived, requireEntity } from "./service-utils";

/** Dependencies required to implement lesson and Class Session operations. */
export interface LessonServiceDependencies { lessons: LessonRepository; sessions: ClassSessionRepository; attendance: AttendanceRepository; enrollments: EnrollmentRepository; progress: ProgressRepository; balanceLedger: BalanceLedgerRepository; outbox: OutboxRepository; unitOfWork: UnitOfWork; }
/** Input used to complete a session under optimistic concurrency. */
export interface CompleteSessionInput { expectedVersion: number; completedByTeacherId: string; idempotencyKey: string; }
/** Input used to cancel a session without deleting its history. */
export interface CancelSessionInput { expectedVersion: number; cancelledBy: string; reason: string; idempotencyKey: string; }

/** Implements reusable Lesson and Class Session lifecycle business rules. */
export class LessonService extends BaseService {
  constructor(private readonly dependencies: LessonServiceDependencies) { super(); }
  /** Creates a draft Lesson and rejects callers attempting to create another lifecycle state. */
  createLesson(input: CreateEntityInput<Lesson, "lessonId">): Promise<Lesson> { if (input.status !== "draft") throw new ValidationError("New lessons must be drafts"); return this.dependencies.lessons.create(input); }
  /** Updates a non-archived Lesson using optimistic concurrency. */
  async updateLesson(id: string, input: UpdateEntityInput<Lesson>): Promise<Lesson> { const lesson = requireEntity(await this.dependencies.lessons.findById(id), "Lesson"); rejectArchived(lesson, "Lesson"); return this.dependencies.lessons.update(id, input); }
  /** Archives a Lesson only when it has no scheduled/live Class Sessions. */
  async archiveLesson(id: string): Promise<Lesson> { const lesson = requireEntity(await this.dependencies.lessons.findById(id), "Lesson"); rejectArchived(lesson, "Lesson"); const active = (await this.dependencies.sessions.findAll()).some((item) => item.lessonId === id && (item.status === "scheduled" || item.status === "live") && !item.archivedAt); if (active) throw new ConflictError("A Lesson with active sessions cannot be archived"); return this.dependencies.lessons.archive(id); }
  /** Schedules a Session only from a published, non-archived Lesson in the same Course. */
  async scheduleSession(input: CreateEntityInput<ClassSession, "sessionId">): Promise<ClassSession> { const lesson = requireEntity(await this.dependencies.lessons.findById(input.lessonId), "Lesson"); rejectArchived(lesson, "Lesson"); if (lesson.status !== "published") throw new ConflictError("Only published lessons can be scheduled"); if (lesson.courseId !== input.courseId) throw new ValidationError("Session Course must match Lesson Course"); if (input.status !== "scheduled") throw new ValidationError("New scheduled sessions must use scheduled status"); if (Date.parse(input.endsAt) <= Date.parse(input.startsAt)) throw new ValidationError("Session end must be after its start"); return this.dependencies.sessions.create(input); }
  /** Transitions a scheduled, non-archived Session to live. */
  async startSession(id: string, expectedVersion: number): Promise<ClassSession> { const session = requireEntity(await this.dependencies.sessions.findById(id), "Session"); rejectArchived(session, "Session"); if (session.status !== "scheduled") throw new ConflictError("Only scheduled sessions can start"); return this.dependencies.sessions.update(id, { expectedVersion, changes: { status: "live" } }); }

  /** Atomically completes a live Session, finalizes Attendance, charges present students once, unlocks Progress, and queues domain events. */
  async completeSession(sessionId: string, input: CompleteSessionInput): Promise<LessonCompletionResult> {
    const session = requireEntity(await this.dependencies.sessions.findById(sessionId), "Session"); rejectArchived(session, "Session");
    if (session.status === "completed" && session.completionRequestId === input.idempotencyKey) return this.readCompletionResult(session);
    if (session.status !== "live") throw new ConflictError("Only live sessions can be completed");
    if (session.version !== input.expectedVersion) throw new ConflictError("Session version changed before completion");
    const attendance = await this.dependencies.attendance.findBySessionId(sessionId);
    if (attendance.length === 0 || attendance.some((item) => item.status === "expected")) throw new ConflictError("Attendance must be resolved before completion");

    this.dependencies.unitOfWork.begin();
    try {
      const timestamp = nowIso(); const finalized: Attendance[] = []; const progressRecords: Progress[] = []; const events: PortalDomainEvent[] = []; let creditsDeducted = 0;
      for (const record of attendance) {
        const official = await this.dependencies.attendance.update(record.attendanceId, { expectedVersion: record.version, changes: { confirmedAt: timestamp, confirmedBy: input.completedByTeacherId, chargeDecision: record.status === "present" ? "charge" : "no_charge" } }); finalized.push(official);
        if (record.status === "present") {
          const enrollment = requireEntity(await this.dependencies.enrollments.findById(record.enrollmentId), "Enrollment"); rejectArchived(enrollment, "Enrollment"); if (enrollment.status !== "active") throw new ConflictError("Present student has no active enrollment");
          const existingCharge = await this.dependencies.balanceLedger.findBySource("attendance", record.attendanceId);
          let balanceEvent = existingCharge;
          if (!balanceEvent) {
            const ledger = await this.dependencies.balanceLedger.findByEnrollmentId(enrollment.enrollmentId); const remaining = enrollment.initialClassCredits + ledger.reduce((sum, item) => sum + item.deltaClasses, 0); if (remaining < 1) throw new ConflictError("Present student has insufficient class credits");
            balanceEvent = await this.dependencies.balanceLedger.append({ enrollmentId: enrollment.enrollmentId, studentId: enrollment.studentId, deltaClasses: -1, eventKind: "attendance_charge", sourceType: "attendance", sourceId: record.attendanceId, effectiveAt: timestamp, reason: `Present for session ${sessionId}`, reversalOfEventId: null, requestId: input.idempotencyKey });
          }
          creditsDeducted += 1;
          const queued = await this.dependencies.outbox.append({ eventType: "credits.deducted", entityType: "enrollment", entityId: enrollment.enrollmentId, payloadVersion: 1, payloadMinimal: { balanceEventId: balanceEvent.balanceEventId, enrollmentId: enrollment.enrollmentId, studentId: enrollment.studentId, attendanceId: record.attendanceId, credits: 1 }, availableAt: timestamp, idempotencyKey: `credits:${record.attendanceId}` });
          events.push({ eventId: queued.eventId, eventType: "credits.deducted", aggregateId: enrollment.enrollmentId, occurredAt: queued.createdAt, payloadVersion: 1, payload: queued.payloadMinimal as never });
          const existingProgress = await this.dependencies.progress.findByTarget(record.studentId, "lesson", session.lessonId);
          let progress = existingProgress;
          if (!progress) {
            progress = await this.dependencies.progress.create({ studentId: record.studentId, courseId: session.courseId, targetType: "lesson", targetId: session.lessonId, status: "in_progress", percentComplete: 0, firstStartedAt: timestamp, completedAt: null, masteredAt: null, lastPracticedAt: timestamp, timesPracticed: 1, assessedBy: null, assessmentNote: null, evidenceSessionId: sessionId });
            const unlocked = await this.dependencies.outbox.append({ eventType: "progress.unlocked", entityType: "progress", entityId: progress.progressId, payloadVersion: 1, payloadMinimal: { studentId: record.studentId, courseId: session.courseId, targetType: "lesson", targetId: session.lessonId }, availableAt: timestamp, idempotencyKey: `progress:${record.studentId}:${session.lessonId}` });
            events.push({ eventId: unlocked.eventId, eventType: "progress.unlocked", aggregateId: progress.progressId, occurredAt: unlocked.createdAt, payloadVersion: 1, payload: unlocked.payloadMinimal as never });
          } else {
            progress = await this.dependencies.progress.update(progress.progressId, { expectedVersion: progress.version, changes: { lastPracticedAt: timestamp, timesPracticed: progress.timesPracticed + 1, evidenceSessionId: sessionId } });
          }
          progressRecords.push(progress);
        }
      }
      const confirmed = await this.dependencies.outbox.append({ eventType: "attendance.confirmed", entityType: "class_session", entityId: sessionId, payloadVersion: 1, payloadMinimal: { sessionId, confirmedBy: input.completedByTeacherId, attendanceIds: finalized.map((item) => item.attendanceId) }, availableAt: timestamp, idempotencyKey: `attendance:${input.idempotencyKey}` });
      events.push({ eventId: confirmed.eventId, eventType: "attendance.confirmed", aggregateId: sessionId, occurredAt: confirmed.createdAt, payloadVersion: 1, payload: confirmed.payloadMinimal as never });
      await this.dependencies.sessions.update(sessionId, { expectedVersion: session.version, changes: { status: "completed", attendanceLockedAt: timestamp, completedAt: timestamp, completedBy: input.completedByTeacherId, completionRequestId: input.idempotencyKey } });
      const completed = await this.dependencies.outbox.append({ eventType: "session.completed", entityType: "class_session", entityId: sessionId, payloadVersion: 1, payloadMinimal: { lessonId: session.lessonId, sessionId, teacherId: session.teacherId }, availableAt: timestamp, idempotencyKey: `session:${input.idempotencyKey}` });
      events.push({ eventId: completed.eventId, eventType: "session.completed", aggregateId: sessionId, occurredAt: completed.createdAt, payloadVersion: 1, payload: completed.payloadMinimal as never });
      this.dependencies.unitOfWork.commit();
      return { sessionId, lessonId: session.lessonId, attendance: this.summarize(sessionId, finalized), creditsDeducted, progressRecords, events };
    } catch (error) { this.dependencies.unitOfWork.rollback(); throw error; }
  }

  /** Cancels and archives a non-terminal Session while preserving its history. */
  async cancelSession(id: string, input: CancelSessionInput): Promise<ClassSession> { if (!input.reason.trim()) throw new ValidationError("Cancellation reason is required"); const session = requireEntity(await this.dependencies.sessions.findById(id), "Session"); rejectArchived(session, "Session"); if (session.status === "completed") throw new ConflictError("Completed sessions cannot be cancelled"); const timestamp = nowIso(); const updated = await this.dependencies.sessions.update(id, { expectedVersion: input.expectedVersion, changes: { status: "archived", cancelledAt: timestamp, cancelledBy: input.cancelledBy, cancellationReason: input.reason } }); await this.dependencies.outbox.append({ eventType: "session.cancelled", entityType: "class_session", entityId: id, payloadVersion: 1, payloadMinimal: { sessionId: id, reason: input.reason }, availableAt: timestamp, idempotencyKey: `session-cancelled:${input.idempotencyKey}` }); return this.dependencies.sessions.archive(updated.sessionId); }
  /** Returns scheduled Sessions ordered by start time. */
  getUpcomingSessions(courseId?: string): Promise<readonly ClassSession[]> { return this.dependencies.sessions.findUpcoming(courseId); }
  /** Returns a Teacher's current live Session. */
  getLiveSession(teacherId: string): Promise<ClassSession | null> { return this.dependencies.sessions.findLiveByTeacherId(teacherId); }
  /** Returns completed/cancelled/archived history for a Lesson. */
  getLessonHistory(lessonId: string): Promise<readonly ClassSession[]> { return this.dependencies.sessions.findHistoryByLessonId(lessonId); }

  private summarize(sessionId: string, records: readonly Attendance[]): AttendanceSummary { const count = (status: Attendance["status"]) => records.filter((item) => item.status === status).length; return { sessionId, total: records.length, expected: count("expected"), present: count("present"), late: count("late"), absent: count("absent"), excused: count("excused"), noShow: count("no_show"), cancelled: count("cancelled"), finalized: true, records }; }
  private async readCompletionResult(session: ClassSession): Promise<LessonCompletionResult> { const records = await this.dependencies.attendance.findBySessionId(session.sessionId); const progressRecords: Progress[] = []; let credits = 0; for (const record of records) { const progress = await this.dependencies.progress.findByTarget(record.studentId, "lesson", session.lessonId); if (progress) progressRecords.push(progress); if (record.status === "present" && await this.dependencies.balanceLedger.findBySource("attendance", record.attendanceId)) credits += 1; } return { sessionId: session.sessionId, lessonId: session.lessonId, attendance: this.summarize(session.sessionId, records), creditsDeducted: credits, progressRecords, events: [] }; }
}
