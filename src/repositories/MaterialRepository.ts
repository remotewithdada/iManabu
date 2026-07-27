import type { LearningMaterial } from "../types";
import type { CreateEntityInput, Repository, UpdateEntityInput } from "./Repository";
/** Persistence boundary for learning-material metadata and visibility. */
export interface MaterialRepository extends Repository<LearningMaterial, CreateEntityInput<LearningMaterial, "materialId">, UpdateEntityInput<LearningMaterial>> {
  findByCourseId(courseId: string): Promise<readonly LearningMaterial[]>;
  findByLessonId(lessonId: string): Promise<readonly LearningMaterial[]>;
}
