import type { StudentContactMethod } from "./student";
import type { AuditedEntity, IsoDateTimeString } from "./common";

/** Consultation review lifecycle values. */
export type ConsultationStatus =
  | "new"
  | "contacted"
  | "qualified"
  | "accepted"
  | "declined"
  | "closed";

/** Public inquiry record before a person becomes a student. */
export interface Consultation extends AuditedEntity {
  consultationId: string;
  fullName: string;
  emailNormalized: string;
  contactMethod: StudentContactMethod;
  contactHandle: string;
  courseInterest: string;
  learningGoal: string;
  currentLevel: string;
  preferredSchedule: string;
  status: ConsultationStatus;
  assignedTeacherId: string | null;
  studentId: string | null;
  enrollmentId: string | null;
  submittedAt: IsoDateTimeString;
  firstContactedAt: IsoDateTimeString | null;
  decisionAt: IsoDateTimeString | null;
  dispositionReason: string | null;
  source: string;
  spamScore: number | null;
  deduplicationKey: string | null;
}

