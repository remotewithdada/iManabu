import type { AuditedEntity, IsoDateTimeString } from "./common";

/** Lesson publication states defined for reusable curriculum records. */
export type LessonPublicationStatus = "draft" | "published" | "archived";

/** Reusable lesson content kept separate from scheduling information. */
export interface LessonContent {
  summary: string;
  objectives: string;
  teacherPlan: string;
  studentSummary: string;
}

/** Reusable curriculum definition that may be taught in many Class Sessions. */
export interface Lesson extends AuditedEntity, LessonContent {
  lessonId: string;
  courseId: string;
  lessonCode: string;
  title: string;
  sequenceNumber: number | null;
  level: string;
  estimatedMinutes: number;
  status: LessonPublicationStatus;
  publishedAt: IsoDateTimeString | null;
  publishedBy: string | null;
}

