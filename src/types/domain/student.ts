import type { AuditedEntity, IsoDateString } from "./common";

/** Persistence lifecycle values defined for the Students sheet. */
export type StudentRecordStatus =
  | "invited"
  | "active"
  | "paused"
  | "inactive"
  | "archived";

/** Supported student contact channels. */
export type StudentContactMethod =
  | "email"
  | "facebook"
  | "messenger"
  | "line"
  | "other";

/** Student onboarding states. */
export type OnboardingStatus = "not_started" | "invited" | "verified" | "complete";

/** Canonical learner profile stored independently from credentials and balances. */
export interface Student extends AuditedEntity {
  studentId: string;
  status: StudentRecordStatus;
  preferredName: string;
  legalName: string;
  emailNormalized: string;
  phoneE164: string;
  contactMethod: StudentContactMethod;
  contactHandle: string;
  timezone: string;
  locale: string;
  dateOfBirth: IsoDateString | null;
  guardianName: string | null;
  guardianEmail: string | null;
  guardianPhone: string | null;
  learningGoals: string;
  currentLevel: string;
  consultationId: string | null;
  onboardingStatus: OnboardingStatus;
}

