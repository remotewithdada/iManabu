import type { LessonRepository, MaterialRepository, OutboxRepository } from "../repositories";
import type { AuditLog, LearningMaterial, MaterialUnlockResult } from "../types";
import { BaseService } from "./BaseService";

/** Persistence ports required for material publication and lesson assignment. */
export interface MaterialServiceDependencies {
  materials: MaterialRepository;
  lessons: LessonRepository;
  outbox: OutboxRepository;
}

/** Defines material visibility, assignment, authorization, and access-history contracts. */
export class MaterialService extends BaseService {
  /** Creates the contract with injected material, lesson, and outbox ports. */
  constructor(private readonly dependencies: MaterialServiceDependencies) { super(); }

  /**
   * Publishes a validated draft material to its configured audience.
   * @param materialId Material to publish.
   * @param expectedVersion Caller-observed version.
   * @returns Published material metadata.
   * @remarks Storage reference, scope, expiry, and audience are revalidated; future implementation updates MaterialRepository then appends `MaterialPublished` to the outbox.
   */
  publishMaterial(_materialId: string, _expectedVersion: number): Promise<LearningMaterial> { return this.pending("MaterialService.publishMaterial"); }

  /**
   * Archives material metadata without deleting the underlying file or history.
   * @param materialId Material to archive.
   * @returns Archived material metadata.
   * @remarks Future implementation delegates to `MaterialRepository.archive`; file deletion remains a separate restricted operation.
   */
  archiveMaterial(_materialId: string): Promise<LearningMaterial> { return this.pending("MaterialService.archiveMaterial"); }

  /**
   * Associates material metadata with a Lesson in the same Course scope.
   * @param materialId Material ID.
   * @param lessonId Lesson ID.
   * @param expectedVersion Caller-observed material version.
   * @returns Updated material metadata.
   * @remarks Future implementation validates both repositories before updating the material's lesson reference.
   */
  assignMaterialToLesson(_materialId: string, _lessonId: string, _expectedVersion: number): Promise<LearningMaterial> { return this.pending("MaterialService.assignMaterialToLesson"); }

  /**
   * Makes an authorized published material available to one student.
   * @param materialId Published Material ID.
   * @param studentId Eligible Student ID.
   * @returns Idempotent unlock outcome.
   * @remarks Course/lesson audience and enrollment must be checked. A future MaterialAssignment repository will persist selected-student unlocks; the outbox can notify afterward.
   */
  unlockMaterial(_materialId: string, _studentId: string): Promise<MaterialUnlockResult> { return this.pending("MaterialService.unlockMaterial"); }

  /**
   * Returns authorized access/download audit history.
   * @param materialId Material whose access history is requested.
   * @param studentId Optional student filter.
   * @returns Restricted audit records, not file contents.
   * @remarks A future access-log repository supplies bounded records; this method must apply teacher/admin scope and retention rules before returning them.
   */
  downloadHistory(_materialId: string, _studentId?: string): Promise<readonly AuditLog[]> { return this.pending("MaterialService.downloadHistory"); }
}
