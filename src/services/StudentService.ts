import type { StudentRepository } from "../repositories";
import type { Student } from "../types";
import { BaseService } from "./BaseService";

/** Implements basic Student lookup and archive operations over an injected repository. */
export class StudentService extends BaseService {
  constructor(private readonly students: StudentRepository) { super(); }
  /** Returns a Student by immutable ID or null. */
  getById(id: string): Promise<Student | null> { return this.students.findById(id); }
  /** Returns the repository's bounded Student collection. */
  list(): Promise<readonly Student[]> { return this.students.findAll(); }
  /** Soft-archives a Student while preserving related history. */
  archive(id: string): Promise<Student> { return this.students.archive(id); }
}
