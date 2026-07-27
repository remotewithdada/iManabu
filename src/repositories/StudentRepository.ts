import type { Student } from "../types";
import type { CreateEntityInput, Repository, UpdateEntityInput } from "./Repository";
/** Persistence boundary for canonical student profiles. */
export interface StudentRepository extends Repository<Student, CreateEntityInput<Student, "studentId">, UpdateEntityInput<Student>> {
  findByEmail(emailNormalized: string): Promise<Student | null>;
}
