import type {
  AttendanceRepository,
  BalanceLedgerRepository,
  ClassSessionRepository,
  CreateEntityInput,
  EnrollmentRepository,
  LessonRepository,
  OutboxRepository,
  ProgressRepository,
  UpdateEntityInput,
} from "../repositories";
import type { ClassSession, Lesson, LessonCompletionResult } from "../types";
import { BaseService } from "./BaseService";

/** Dependencies required to implement lesson and Class Session business operations. */
export interface LessonServiceDependencies {
  lessons: LessonRepository;
  sessions: ClassSessionRepository;
  attendance: AttendanceRepository;
  enrollments: EnrollmentRepository;
  progress: ProgressRepository;
  balanceLedger: BalanceLedgerRepository;
  outbox: OutboxRepository;
}

/** Input used to complete a session under optimistic concurrency. */
export interface CompleteSessionInput {
  expectedVersion: number;
  completedByTeacherId: string;
  idempotencyKey: string;
}

/** Input used to cancel a session without deleting its history. */
export interface CancelSessionInput {
  expectedVersion: number;
  cancelledBy: string;
  reason: string;
  idempotencyKey: string;
}

/**
 * Defines curriculum and Class Session lifecycle rules.
 * Implementations must coordinate repositories atomically where possible and use outbox events after source writes.
 */
export class LessonService extends BaseService {
  /** Creates the contract with all persistence ports injected for isolated testing. */
  constructor(private readonly dependencies: LessonServiceDependencies) { super(); }

  /**
   * Creates a draft reusable Lesson.
   * @param input Lesson fields excluding server-owned ID/audit fields.
   * @returns The persisted draft Lesson.
   * @remarks Validates course ownership/code uniqueness; future implementation calls `LessonRepository.create` only after validation.
   */
  createLesson(_input: CreateEntityInput<Lesson, "lessonId">): Promise<Lesson> {
    return this.pending("LessonService.createLesson");
  }

  /**
   * Updates editable Lesson content using optimistic concurrency.
   * @param lessonId Immutable Lesson ID.
   * @param input Expected version and allowlisted changes.
   * @returns The updated Lesson.
   * @remarks Historical meaning must be versioned rather than silently rewritten; future implementation reads then updates the Lesson repository.
   */
  updateLesson(_lessonId: string, _input: UpdateEntityInput<Lesson>): Promise<Lesson> {
    return this.pending("LessonService.updateLesson");
  }

  /**
   * Soft-archives a Lesson while preserving all Class Session and Progress references.
   * @param lessonId Lesson to archive.
   * @returns The archived Lesson.
   * @remarks New scheduling is blocked after archive; future implementation checks active sessions before `LessonRepository.archive`.
   */
  archiveLesson(_lessonId: string): Promise<Lesson> {
    return this.pending("LessonService.archiveLesson");
  }

  /**
   * Creates a validated scheduled Class Session from a published Lesson.
   * @param input Session fields excluding server-owned ID/audit fields.
   * @returns The scheduled Class Session.
   * @remarks Course/Lesson identity, teacher, times, capacity, and conflicts are validated before `ClassSessionRepository.create`; notification is queued afterward.
   */
  scheduleSession(_input: CreateEntityInput<ClassSession, "sessionId">): Promise<ClassSession> {
    return this.pending("LessonService.scheduleSession");
  }

  /**
   * Transitions a scheduled session to live.
   * @param sessionId Session to start.
   * @param expectedVersion Version observed by the caller.
   * @returns The live Class Session.
   * @remarks Draft/completed/archived sessions cannot start; future implementation reads and updates `ClassSessionRepository`.
   */
  startSession(_sessionId: string, _expectedVersion: number): Promise<ClassSession> {
    return this.pending("LessonService.startSession");
  }

  /**
   * Completes the central teaching transaction.
   * @param sessionId Live session to complete.
   * @param input Actor, expected version, and idempotency key.
   * @returns Attendance, credit, progress, and event outcomes.
   * @remarks Finalizes attendance, deducts one credit only for present students, preserves previously unlocked/completed progress, and emits outbox events. Repeats create new Attendance/ledger events without duplicating first completion. Future implementation coordinates session, attendance, enrollment, ledger, progress, and outbox repositories.
   */
  completeSession(_sessionId: string, _input: CompleteSessionInput): Promise<LessonCompletionResult> {
    return this.pending("LessonService.completeSession");
  }

  /**
   * Cancels a non-archived session with an audit reason.
   * @param sessionId Session to cancel.
   * @param input Actor, reason, version, and idempotency key.
   * @returns The cancelled/terminal Class Session representation.
   * @remarks Cancellation never masquerades as completion and never deletes history; future implementation updates the session and queues notifications.
   */
  cancelSession(_sessionId: string, _input: CancelSessionInput): Promise<ClassSession> {
    return this.pending("LessonService.cancelSession");
  }

  /**
   * Returns upcoming scheduled sessions, optionally for one course.
   * @param courseId Optional course scope.
   * @returns Sessions ordered by start time.
   * @remarks Future implementation delegates to the bounded `ClassSessionRepository.findUpcoming` query.
   */
  getUpcomingSessions(_courseId?: string): Promise<readonly ClassSession[]> {
    return this.pending("LessonService.getUpcomingSessions");
  }

  /**
   * Returns the teacher's current live session, if any.
   * @param teacherId Teacher whose live session is requested.
   * @returns One live session or null.
   * @remarks Future implementation calls `ClassSessionRepository.findLiveByTeacherId` and enforces teacher scope above this layer.
   */
  getLiveSession(_teacherId: string): Promise<ClassSession | null> {
    return this.pending("LessonService.getLiveSession");
  }

  /**
   * Returns immutable teaching history for a Lesson.
   * @param lessonId Lesson whose sessions are requested.
   * @returns Completed, cancelled, and archived Class Sessions.
   * @remarks Future implementation uses `ClassSessionRepository.findHistoryByLessonId`; archived records remain readable but not editable.
   */
  getLessonHistory(_lessonId: string): Promise<readonly ClassSession[]> {
    return this.pending("LessonService.getLessonHistory");
  }
}
