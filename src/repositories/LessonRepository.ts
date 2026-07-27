import type { Lesson } from "../types";
import type { CreateEntityInput, Repository, UpdateEntityInput } from "./Repository";
/** Persistence boundary for reusable curriculum lessons. */
export interface LessonRepository extends Repository<Lesson, CreateEntityInput<Lesson, "lessonId">, UpdateEntityInput<Lesson>> {
  findByCourseId(courseId: string): Promise<readonly Lesson[]>;
}
