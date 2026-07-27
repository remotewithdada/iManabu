import type { IsoDateTimeString, ProgressTargetType } from "./domain";

/** Common immutable metadata carried by a domain event. */
export interface DomainEvent<TType extends string, TPayload> {
  eventId: string;
  eventType: TType;
  aggregateId: string;
  occurredAt: IsoDateTimeString;
  payloadVersion: number;
  payload: Readonly<TPayload>;
}

/** Emitted after a Class Session completes successfully. */
export interface LessonCompleted extends DomainEvent<"session.completed", {
  lessonId: string;
  sessionId: string;
  teacherId: string;
}> {}

/** Emitted after official attendance for a session is finalized. */
export interface AttendanceConfirmed extends DomainEvent<"attendance.confirmed", {
  sessionId: string;
  confirmedBy: string;
  attendanceIds: readonly string[];
}> {}

/** Emitted for one idempotent class-credit deduction. */
export interface CreditsDeducted extends DomainEvent<"credits.deducted", {
  balanceEventId: string;
  enrollmentId: string;
  studentId: string;
  attendanceId: string;
  credits: number;
}> {}

/** Emitted when a curriculum target becomes available to a student. */
export interface ProgressUnlocked extends DomainEvent<"progress.unlocked", {
  studentId: string;
  courseId: string;
  targetType: ProgressTargetType;
  targetId: string;
}> {}

/** Emitted after learning material becomes visible to its authorized audience. */
export interface MaterialPublished extends DomainEvent<"material.published", {
  materialId: string;
  courseId: string | null;
  lessonId: string | null;
}> {}

/** Emitted after a teacher approves a consultation for conversion. */
export interface ConsultationApproved extends DomainEvent<"consultation.approved", {
  consultationId: string;
  approvedByTeacherId: string;
}> {}

/** Domain events currently defined by Portal v1 business contracts. */
export type PortalDomainEvent =
  | LessonCompleted
  | AttendanceConfirmed
  | CreditsDeducted
  | ProgressUnlocked
  | MaterialPublished
  | ConsultationApproved;
