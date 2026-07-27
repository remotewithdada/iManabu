import type { LessonRepository } from "../repositories";
import type { Lesson } from "../types";
import { BaseService } from "./BaseService";
/** Coordinates future lesson planning, publication, and archival rules. */
export class LessonService extends BaseService {
  constructor(private readonly lessons: LessonRepository) { super(); }
  getById(_id: string): Promise<Lesson | null> { return this.pending("LessonService.getById"); }
  listForCourse(_courseId: string): Promise<readonly Lesson[]> { return this.pending("LessonService.listForCourse"); }
}
