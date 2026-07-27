import type { TeacherRepository } from "../repositories";
import type { Teacher } from "../types";
import { BaseService } from "./BaseService";
/** Coordinates future teacher profile, scope, and lifecycle operations. */
export class TeacherService extends BaseService {
  /** Creates the contract with a replaceable Teacher repository. */
  constructor(private readonly teachers: TeacherRepository) { super(); }
  /**
   * Returns one teacher profile by immutable ID.
   * @param id Teacher ID.
   * @returns The Teacher or null.
   * @remarks Future implementation calls `TeacherRepository.findById` after application-layer scope checks.
   */
  getById(_id: string): Promise<Teacher | null> { return this.pending("TeacherService.getById"); }
  /**
   * Returns a bounded authorized teacher collection.
   * @returns Teacher records visible to the caller.
   * @remarks Future implementation delegates to the repository and returns safe projections above the domain layer.
   */
  list(): Promise<readonly Teacher[]> { return this.pending("TeacherService.list"); }
}
