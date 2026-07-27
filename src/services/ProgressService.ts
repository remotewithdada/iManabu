import type { ProgressRepository } from "../repositories";
import type { Progress } from "../types";
import { BaseService } from "./BaseService";
/** Coordinates future progress transitions and repeat-practice behavior. */
export class ProgressService extends BaseService {
  constructor(private readonly progress: ProgressRepository) { super(); }
  listForStudent(_studentId: string): Promise<readonly Progress[]> { return this.pending("ProgressService.listForStudent"); }
}
