import type { StudentRepository } from "../repositories";
import type { Student } from "../types";
import { BaseService } from "./BaseService";
/** Coordinates future student validation, authorization, lifecycle, and persistence. */
export class StudentService extends BaseService {
  constructor(private readonly students: StudentRepository) { super(); }
  getById(_id: string): Promise<Student | null> { return this.pending("StudentService.getById"); }
  list(): Promise<readonly Student[]> { return this.pending("StudentService.list"); }
  archive(_id: string): Promise<Student> { return this.pending("StudentService.archive"); }
}
