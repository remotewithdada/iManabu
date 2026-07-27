import type { OutboxRepository, ProgressRepository } from "../repositories";
import type { IsoDateTimeString, Progress, ProgressSummary } from "../types";
import { BaseService } from "./BaseService";

/** Persistence ports required for curriculum progress operations. */
export interface ProgressServiceDependencies {
  progress: ProgressRepository;
  outbox: OutboxRepository;
}

/** Defines unlock, completion, repeat-practice, and homework-assignment contracts. */
export class ProgressService extends BaseService {
  /** Creates the contract with injected progress and event persistence. */
  constructor(private readonly dependencies: ProgressServiceDependencies) { super(); }

  /**
   * Unlocks a Lesson target for one student.
   * @param studentId Student receiving access.
   * @param courseId Owning Course ID.
   * @param lessonId Lesson target ID.
   * @returns Created or existing Progress record.
   * @remarks Unlock is idempotent and cannot downgrade completion; future implementation upserts through `ProgressRepository` and emits `ProgressUnlocked`.
   */
  unlockLesson(_studentId: string, _courseId: string, _lessonId: string): Promise<Progress> { return this.pending("ProgressService.unlockLesson"); }

  /**
   * Completes a Lesson target or records repeat practice.
   * @param studentId Student whose progress changes.
   * @param lessonId Lesson target ID.
   * @param evidenceSessionId Session supporting the change.
   * @returns Updated Progress record.
   * @remarks First completion sets completed state; repeating increments practice metadata and never removes unlocked/completed/mastered progress. Future implementation reads by target then creates/updates Progress.
   */
  completeLesson(_studentId: string, _lessonId: string, _evidenceSessionId: string): Promise<Progress> { return this.pending("ProgressService.completeLesson"); }

  /**
   * Unlocks a vocabulary target idempotently.
   * @param studentId Student receiving access.
   * @param courseId Owning Course ID.
   * @param vocabularyId Vocabulary target ID.
   * @returns Created or existing Progress record.
   * @remarks Future implementation upserts the target and queues `ProgressUnlocked` through the outbox.
   */
  unlockVocabulary(_studentId: string, _courseId: string, _vocabularyId: string): Promise<Progress> { return this.pending("ProgressService.unlockVocabulary"); }

  /**
   * Unlocks a kanji target idempotently.
   * @param studentId Student receiving access.
   * @param courseId Owning Course ID.
   * @param kanjiId Kanji target ID.
   * @returns Created or existing Progress record.
   * @remarks Future implementation upserts the target and appends an outbox event after persistence.
   */
  unlockKanji(_studentId: string, _courseId: string, _kanjiId: string): Promise<Progress> { return this.pending("ProgressService.unlockKanji"); }

  /**
   * Unlocks a grammar target idempotently.
   * @param studentId Student receiving access.
   * @param courseId Owning Course ID.
   * @param grammarId Grammar target ID.
   * @returns Created or existing Progress record.
   * @remarks Future implementation upserts the target and preserves any stronger existing progress state.
   */
  unlockGrammar(_studentId: string, _courseId: string, _grammarId: string): Promise<Progress> { return this.pending("ProgressService.unlockGrammar"); }

  /**
   * Defines the future command for assigning a published material as homework.
   * @param studentId Student receiving homework.
   * @param materialId Published material to assign.
   * @param dueAt Optional due date/time.
   * @returns Completion once the future assignment record and notification are committed.
   * @remarks Homework persistence is intentionally deferred until its domain model exists; a future assignment repository and outbox interaction are required.
   */
  assignHomework(_studentId: string, _materialId: string, _dueAt: IsoDateTimeString | null): Promise<void> { return this.pending("ProgressService.assignHomework"); }

  /**
   * Returns progress grouped for one student and course.
   * @param studentId Student ID.
   * @param courseId Course ID.
   * @returns Counts and underlying Progress records.
   * @remarks Future implementation performs a bounded repository query and derives counts without creating parallel editable totals.
   */
  getProgress(_studentId: string, _courseId: string): Promise<ProgressSummary> { return this.pending("ProgressService.getProgress"); }
}
