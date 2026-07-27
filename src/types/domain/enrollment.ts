import type { ChargePolicy } from "./course";
import type { AuditedEntity, IsoDateString, IsoDateTimeString } from "./common";

/** Enrollment lifecycle values. */
export type EnrollmentStatus =
  | "pending"
  | "active"
  | "paused"
  | "completed"
  | "cancelled"
  | "archived";

/** Time-bound relationship between a student and a course. */
export interface Enrollment extends AuditedEntity {
  enrollmentId: string;
  studentId: string;
  courseId: string;
  status: EnrollmentStatus;
  startsOn: IsoDateString;
  endsOn: IsoDateString | null;
  initialClassCredits: number;
  chargePolicy: ChargePolicy;
  priceMinor: number;
  currency: string;
  primaryTeacherId: string | null;
  sourceConsultationId: string | null;
  activatedAt: IsoDateTimeString | null;
  completedAt: IsoDateTimeString | null;
  cancellationReason: string | null;
}

