import type { AuditedEntity, IsoDateTimeString } from "./common";

/** Supported progress target categories. */
export type ProgressTargetType = "lesson" | "vocabulary" | "kanji" | "grammar";

/** Student learning states. */
export type ProgressStatus = "not_started" | "in_progress" | "completed" | "mastered";

/** Student learning state for one curriculum target. */
export interface Progress extends AuditedEntity {
  progressId: string;
  studentId: string;
  courseId: string;
  targetType: ProgressTargetType;
  targetId: string;
  status: ProgressStatus;
  percentComplete: number;
  firstStartedAt: IsoDateTimeString | null;
  completedAt: IsoDateTimeString | null;
  masteredAt: IsoDateTimeString | null;
  lastPracticedAt: IsoDateTimeString | null;
  timesPracticed: number;
  assessedBy: string | null;
  assessmentNote: string | null;
  evidenceSessionId: string | null;
}

