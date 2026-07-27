import type { AuditedEntity } from "./common";

/** Persistence lifecycle values defined for the Teachers sheet. */
export type TeacherStatus = "invited" | "active" | "inactive" | "archived";

/** Canonical teacher profile and operational defaults. */
export interface Teacher extends AuditedEntity {
  teacherId: string;
  status: TeacherStatus;
  displayName: string;
  legalName: string;
  emailNormalized: string;
  phoneE164: string;
  timezone: string;
  locale: string;
  publicBio: string | null;
  publicImageUrl: string | null;
  defaultSessionMinutes: number;
  availabilityNotes: string | null;
  canManageAllStudents: boolean;
}

