import type { Announcement } from "../types";
import type { CreateEntityInput, Repository, UpdateEntityInput } from "./Repository";
/** Persistence boundary for canonical announcements and publication state. */
export interface AnnouncementRepository extends Repository<Announcement, CreateEntityInput<Announcement, "announcementId">, UpdateEntityInput<Announcement>> {
  findByStatus(status: Announcement["status"]): Promise<readonly Announcement[]>;
}
