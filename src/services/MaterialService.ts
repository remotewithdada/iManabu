import { ConflictError } from "../errors";
import type { LessonRepository, MaterialRepository, OutboxRepository } from "../repositories";
import type { AuditLog, LearningMaterial, MaterialUnlockResult } from "../types";
import { BaseService } from "./BaseService";
import { nowIso, rejectArchived, requireEntity } from "./service-utils";

/** Dependencies required for material publication and lesson assignment. */
export interface MaterialServiceDependencies { materials: MaterialRepository; lessons: LessonRepository; outbox: OutboxRepository; }
/** Implements material publication, assignment, unlock, and history contracts. */
export class MaterialService extends BaseService {
  constructor(private readonly dependencies: MaterialServiceDependencies) { super(); }
  /** Publishes a draft Material and queues `material.published` exactly once. */
  async publishMaterial(id: string, expectedVersion: number): Promise<LearningMaterial> { const material = requireEntity(await this.dependencies.materials.findById(id), "Material"); rejectArchived(material, "Material"); if (material.visibility !== "draft") throw new ConflictError("Only draft materials can be published"); const updated = await this.dependencies.materials.update(id, { expectedVersion, changes: { visibility: "published", publishedAt: nowIso() } }); await this.dependencies.outbox.append({ eventType: "material.published", entityType: "learning_material", entityId: id, payloadVersion: 1, payloadMinimal: { materialId: id, courseId: updated.courseId, lessonId: updated.lessonId }, availableAt: nowIso(), idempotencyKey: `material-published:${id}:${updated.version}` }); return updated; }
  /** Archives Material metadata without deleting its file reference or history. */
  archiveMaterial(id: string): Promise<LearningMaterial> { return this.dependencies.materials.archive(id); }
  /** Assigns Material to a Lesson after validating compatible Course scope. */
  async assignMaterialToLesson(id: string, lessonId: string, expectedVersion: number): Promise<LearningMaterial> { const material = requireEntity(await this.dependencies.materials.findById(id), "Material"); rejectArchived(material, "Material"); const lesson = requireEntity(await this.dependencies.lessons.findById(lessonId), "Lesson"); rejectArchived(lesson, "Lesson"); if (material.courseId && material.courseId !== lesson.courseId) throw new ConflictError("Material and Lesson belong to different Courses"); return this.dependencies.materials.update(id, { expectedVersion, changes: { lessonId, courseId: material.courseId ?? lesson.courseId } }); }
  /** Queues an idempotent student-specific Material unlock without external delivery. */
  async unlockMaterial(materialId: string, studentId: string): Promise<MaterialUnlockResult> { const material = requireEntity(await this.dependencies.materials.findById(materialId), "Material"); rejectArchived(material, "Material"); if (material.visibility !== "published") throw new ConflictError("Only published materials can be unlocked"); await this.dependencies.outbox.append({ eventType: "material.unlocked", entityType: "learning_material", entityId: materialId, payloadVersion: 1, payloadMinimal: { materialId, studentId }, availableAt: nowIso(), idempotencyKey: `material-unlocked:${materialId}:${studentId}` }); return { materialId, studentId, unlocked: true }; }
  /** Returns an empty in-memory access history until an Audit repository contract exists. */
  async downloadHistory(_materialId: string, _studentId?: string): Promise<readonly AuditLog[]> { return []; }
}
