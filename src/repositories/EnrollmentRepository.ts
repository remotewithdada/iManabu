import type { Enrollment } from "../types";
import type { CreateEntityInput, Repository, UpdateEntityInput } from "./Repository";
/** Persistence boundary for student-course enrollment relationships. */
export interface EnrollmentRepository extends Repository<Enrollment, CreateEntityInput<Enrollment, "enrollmentId">, UpdateEntityInput<Enrollment>> {
  findByStudentId(studentId: string): Promise<readonly Enrollment[]>;
  findActiveByStudentId(studentId: string): Promise<readonly Enrollment[]>;
}
