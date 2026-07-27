import type {
  Attendance,
  Consultation,
  EnrollmentStatus,
  Progress,
  ProgressStatus,
} from "./domain";
import type { PortalDomainEvent } from "./events";

/** Finalized attendance counts for one Class Session. */
export interface AttendanceSummary {
  sessionId: string;
  total: number;
  expected: number;
  present: number;
  late: number;
  absent: number;
  excused: number;
  noShow: number;
  cancelled: number;
  finalized: boolean;
  records: readonly Attendance[];
}

/** Result of the atomic business operation that completes a Class Session. */
export interface LessonCompletionResult {
  sessionId: string;
  lessonId: string;
  attendance: AttendanceSummary;
  creditsDeducted: number;
  progressRecords: readonly Progress[];
  events: readonly PortalDomainEvent[];
}

/** Ledger-derived class-credit and lifecycle view for one enrollment. */
export interface EnrollmentSummary {
  enrollmentId: string;
  studentId: string;
  status: EnrollmentStatus;
  initialCredits: number;
  ledgerDelta: number;
  remainingCredits: number;
}

/** Aggregated progress view for one student and course. */
export interface ProgressSummary {
  studentId: string;
  courseId: string;
  counts: Readonly<Record<ProgressStatus, number>>;
  records: readonly Progress[];
}

/** Consultation state plus records created by an idempotent conversion. */
export interface ConsultationSummary {
  consultation: Consultation;
  studentId: string | null;
  enrollmentId: string | null;
  welcomeQueued: boolean;
}

/** Numerator, denominator, and percentage for a documented attendance policy. */
export interface AttendanceRate {
  attended: number;
  eligible: number;
  percentage: number;
}

/** Result of making a material available to one student. */
export interface MaterialUnlockResult {
  materialId: string;
  studentId: string;
  unlocked: boolean;
}

