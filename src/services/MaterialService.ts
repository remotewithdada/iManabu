import type { MaterialRepository } from "../repositories";
import type { LearningMaterial } from "../types";
import { BaseService } from "./BaseService";
/** Coordinates future material scope, publication, and access rules. */
export class MaterialService extends BaseService {
  constructor(private readonly materials: MaterialRepository) { super(); }
  listForCourse(_courseId: string): Promise<readonly LearningMaterial[]> { return this.pending("MaterialService.listForCourse"); }
}
