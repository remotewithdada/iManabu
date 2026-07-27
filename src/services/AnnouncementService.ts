import { ConflictError, ValidationError } from "../errors";
import type { AnnouncementRepository, OutboxRepository } from "../repositories";
import type { Announcement, IsoDateTimeString } from "../types";
import { BaseService } from "./BaseService";
import { nowIso, rejectArchived, requireEntity } from "./service-utils";

/** Dependencies required for announcement lifecycle and pending delivery work. */
export interface AnnouncementServiceDependencies { announcements: AnnouncementRepository; outbox: OutboxRepository; }
/** Implements announcement scheduling, publication, archive, and notification queueing. */
export class AnnouncementService extends BaseService {
  constructor(private readonly dependencies: AnnouncementServiceDependencies) { super(); }
  /** Publishes a draft/scheduled Announcement after validating its publication window. */
  async publishAnnouncement(id: string, expectedVersion: number): Promise<Announcement> { const item = requireEntity(await this.dependencies.announcements.findById(id), "Announcement"); rejectArchived(item, "Announcement"); if (item.status !== "draft" && item.status !== "scheduled") throw new ConflictError("Announcement cannot be published from its current state"); const timestamp = nowIso(); if (item.expiresAt && Date.parse(item.expiresAt) <= Date.parse(timestamp)) throw new ConflictError("Expired announcements cannot be published"); return this.dependencies.announcements.update(id, { expectedVersion, changes: { status: "published", publishedAt: timestamp } }); }
  /** Archives an Announcement without deleting its publication history. */
  archiveAnnouncement(id: string): Promise<Announcement> { return this.dependencies.announcements.archive(id); }
  /** Schedules a draft Announcement before its expiry. */
  async scheduleAnnouncement(id: string, publishAt: IsoDateTimeString, expectedVersion: number): Promise<Announcement> { const item = requireEntity(await this.dependencies.announcements.findById(id), "Announcement"); rejectArchived(item, "Announcement"); if (item.status !== "draft") throw new ConflictError("Only draft announcements can be scheduled"); if (Number.isNaN(Date.parse(publishAt))) throw new ValidationError("Publish time is invalid"); if (item.expiresAt && Date.parse(publishAt) >= Date.parse(item.expiresAt)) throw new ValidationError("Publish time must precede expiry"); return this.dependencies.announcements.update(id, { expectedVersion, changes: { status: "scheduled", publishAt } }); }
  /** Queues notification for a published Announcement and never sends it inline. */
  async notifyStudents(id: string, key: string): Promise<void> { const item = requireEntity(await this.dependencies.announcements.findById(id), "Announcement"); rejectArchived(item, "Announcement"); if (item.status !== "published") throw new ConflictError("Only published announcements can notify students"); await this.dependencies.outbox.append({ eventType: "announcement.published", entityType: "announcement", entityId: id, payloadVersion: 1, payloadMinimal: { announcementId: id, audienceType: item.audienceType, audienceReference: item.audienceReference }, availableAt: nowIso(), idempotencyKey: `announcement:${key}` }); }
}
