import type { Progress } from "../types";
import type { CreateEntityInput, Repository, UpdateEntityInput } from "./Repository";
/** Persistence boundary for student curriculum progress. */
export interface ProgressRepository extends Repository<Progress, CreateEntityInput<Progress, "progressId">, UpdateEntityInput<Progress>> {
  findByStudentId(studentId: string): Promise<readonly Progress[]>;
  findByTarget(studentId: string, targetType: Progress["targetType"], targetId: string): Promise<Progress | null>;
}
