import type { TeacherRepository } from "../repositories";
import type { Teacher } from "../types";
import { BaseService } from "./BaseService";
/** Coordinates future teacher profile, scope, and lifecycle operations. */
export class TeacherService extends BaseService {
  constructor(private readonly teachers: TeacherRepository) { super(); }
  getById(_id: string): Promise<Teacher | null> { return this.pending("TeacherService.getById"); }
  list(): Promise<readonly Teacher[]> { return this.pending("TeacherService.list"); }
}
