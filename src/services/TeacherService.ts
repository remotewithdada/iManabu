import type { TeacherRepository } from "../repositories";
import type { Teacher } from "../types";
import { BaseService } from "./BaseService";

/** Implements basic Teacher lookup operations over an injected repository. */
export class TeacherService extends BaseService {
  constructor(private readonly teachers: TeacherRepository) { super(); }
  /** Returns a Teacher by immutable ID or null. */
  getById(id: string): Promise<Teacher | null> { return this.teachers.findById(id); }
  /** Returns the repository's bounded Teacher collection. */
  list(): Promise<readonly Teacher[]> { return this.teachers.findAll(); }
}
