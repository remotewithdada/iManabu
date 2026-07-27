import type { Teacher } from "../types";
import type { CreateEntityInput, Repository, UpdateEntityInput } from "./Repository";
/** Persistence boundary for teacher profiles and lifecycle state. */
export interface TeacherRepository extends Repository<Teacher, CreateEntityInput<Teacher, "teacherId">, UpdateEntityInput<Teacher>> {
  findByEmail(emailNormalized: string): Promise<Teacher | null>;
}
