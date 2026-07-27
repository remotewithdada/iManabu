import type { AnnouncementRepository } from "../repositories";
import type { Announcement } from "../types";
import { BaseService } from "./BaseService";
/** Coordinates future announcement audience, scheduling, and publication. */
export class AnnouncementService extends BaseService {
  constructor(private readonly announcements: AnnouncementRepository) { super(); }
  listPublished(): Promise<readonly Announcement[]> { return this.pending("AnnouncementService.listPublished"); }
}
