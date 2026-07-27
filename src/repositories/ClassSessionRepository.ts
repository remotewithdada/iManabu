import type { ClassSession } from "../types";
import type { CreateEntityInput, Repository, UpdateEntityInput } from "./Repository";

/** Persistence boundary required for Class Session lifecycle operations. */
export interface ClassSessionRepository extends Repository<ClassSession, CreateEntityInput<ClassSession, "sessionId">, UpdateEntityInput<ClassSession>> {
  findUpcoming(courseId?: string): Promise<readonly ClassSession[]>;
  findLiveByTeacherId(teacherId: string): Promise<ClassSession | null>;
  findHistoryByLessonId(lessonId: string): Promise<readonly ClassSession[]>;
}
