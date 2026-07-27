import { NotFoundError } from "../errors";
import type { OutboxRepository, ProgressRepository } from "../repositories";
import type { IsoDateTimeString, Progress, ProgressSummary, ProgressTargetType } from "../types";
import { BaseService } from "./BaseService";
import { nowIso } from "./service-utils";

/** Persistence ports required for curriculum progress operations. */
export interface ProgressServiceDependencies { progress: ProgressRepository; outbox: OutboxRepository; }
/** Implements monotonic curriculum progress and repeat-practice rules. */
export class ProgressService extends BaseService {
  constructor(private readonly dependencies: ProgressServiceDependencies) { super(); }
  /** Idempotently unlocks a Lesson without downgrading an existing state. */
  unlockLesson(studentId: string, courseId: string, lessonId: string): Promise<Progress> { return this.unlock(studentId, courseId, "lesson", lessonId); }
  /** Completes first participation or records repeat practice without moving progress backwards. */
  async completeLesson(studentId: string, lessonId: string, evidenceSessionId: string): Promise<Progress> { const existing = await this.dependencies.progress.findByTarget(studentId, "lesson", lessonId); if (!existing) throw new NotFoundError("Lesson progress must be unlocked before completion"); const timestamp = nowIso(); return this.dependencies.progress.update(existing.progressId, { expectedVersion: existing.version, changes: { status: existing.status === "mastered" ? "mastered" : "completed", percentComplete: 100, completedAt: existing.completedAt ?? timestamp, lastPracticedAt: timestamp, timesPracticed: existing.timesPracticed + 1, evidenceSessionId } }); }
  /** Idempotently unlocks vocabulary progress. */
  unlockVocabulary(studentId: string, courseId: string, id: string): Promise<Progress> { return this.unlock(studentId, courseId, "vocabulary", id); }
  /** Idempotently unlocks kanji progress. */
  unlockKanji(studentId: string, courseId: string, id: string): Promise<Progress> { return this.unlock(studentId, courseId, "kanji", id); }
  /** Idempotently unlocks grammar progress. */
  unlockGrammar(studentId: string, courseId: string, id: string): Promise<Progress> { return this.unlock(studentId, courseId, "grammar", id); }
  /** Queues a homework assignment event without contacting an external service. */
  async assignHomework(studentId: string, materialId: string, dueAt: IsoDateTimeString | null): Promise<void> { await this.dependencies.outbox.append({ eventType: "homework.assigned", entityType: "student", entityId: studentId, payloadVersion: 1, payloadMinimal: { studentId, materialId, dueAt }, availableAt: nowIso(), idempotencyKey: `homework:${studentId}:${materialId}:${dueAt ?? "none"}` }); }
  /** Returns course-scoped records and status counts derived from current progress. */
  async getProgress(studentId: string, courseId: string): Promise<ProgressSummary> { const records = (await this.dependencies.progress.findByStudentId(studentId)).filter((item) => item.courseId === courseId); const counts = { not_started: 0, in_progress: 0, completed: 0, mastered: 0 }; for (const item of records) counts[item.status] += 1; return { studentId, courseId, counts, records }; }

  private async unlock(studentId: string, courseId: string, targetType: ProgressTargetType, targetId: string): Promise<Progress> { const existing = await this.dependencies.progress.findByTarget(studentId, targetType, targetId); if (existing) return existing; const timestamp = nowIso(); const progress = await this.dependencies.progress.create({ studentId, courseId, targetType, targetId, status: "in_progress", percentComplete: 0, firstStartedAt: timestamp, completedAt: null, masteredAt: null, lastPracticedAt: null, timesPracticed: 0, assessedBy: null, assessmentNote: null, evidenceSessionId: null }); await this.dependencies.outbox.append({ eventType: "progress.unlocked", entityType: "progress", entityId: progress.progressId, payloadVersion: 1, payloadMinimal: { studentId, courseId, targetType, targetId }, availableAt: timestamp, idempotencyKey: `progress-unlocked:${studentId}:${targetType}:${targetId}` }); return progress; }
}
