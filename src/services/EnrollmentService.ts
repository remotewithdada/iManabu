import type { EnrollmentRepository } from "../repositories";
import type { Enrollment } from "../types";
import { BaseService } from "./BaseService";
/** Coordinates future enrollment lifecycle and class-credit policy. */
export class EnrollmentService extends BaseService {
  constructor(private readonly enrollments: EnrollmentRepository) { super(); }
  listForStudent(_studentId: string): Promise<readonly Enrollment[]> { return this.pending("EnrollmentService.listForStudent"); }
  archive(_id: string): Promise<Enrollment> { return this.pending("EnrollmentService.archive"); }
}
