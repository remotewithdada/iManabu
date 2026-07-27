import type { StudentRepository } from "../repositories";
import type { Student } from "../types";
import { BaseService } from "./BaseService";
/** Coordinates future student validation, authorization, lifecycle, and persistence. */
export class StudentService extends BaseService {
  /** Creates the contract with a replaceable Student repository. */
  constructor(private readonly students: StudentRepository) { super(); }
  /**
   * Returns one student profile by immutable ID.
   * @param id Student ID.
   * @returns The Student or null.
   * @remarks Future implementation calls `StudentRepository.findById`; caller authorization is enforced at the application boundary.
   */
  getById(_id: string): Promise<Student | null> { return this.pending("StudentService.getById"); }
  /**
   * Returns a bounded authorized student collection.
   * @returns Student records visible to the caller's scope.
   * @remarks Future implementation delegates to a bounded repository query; it must never power browser-side all-student filtering.
   */
  list(): Promise<readonly Student[]> { return this.pending("StudentService.list"); }
  /**
   * Soft-archives a student while preserving educational and ledger history.
   * @param id Student ID.
   * @returns Archived Student record.
   * @remarks Future implementation checks active relationships and uses `StudentRepository.archive`, never routine hard deletion.
   */
  archive(_id: string): Promise<Student> { return this.pending("StudentService.archive"); }
}
