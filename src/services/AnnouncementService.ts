import type { AnnouncementRepository, OutboxRepository } from "../repositories";
import type { Announcement, IsoDateTimeString } from "../types";
import { BaseService } from "./BaseService";

/** Persistence ports required for announcement publication and delivery work. */
export interface AnnouncementServiceDependencies {
  announcements: AnnouncementRepository;
  outbox: OutboxRepository;
}

/** Defines announcement scheduling, publication, audience, and notification contracts. */
export class AnnouncementService extends BaseService {
  /** Creates the contract with announcement and outbox dependencies injected. */
  constructor(private readonly dependencies: AnnouncementServiceDependencies) { super(); }

  /**
   * Publishes a draft/scheduled announcement to its validated audience.
   * @param announcementId Announcement to publish.
   * @param expectedVersion Caller-observed version.
   * @returns Published Announcement.
   * @remarks Audience and publication window are revalidated; future implementation updates AnnouncementRepository before queuing delivery work.
   */
  publishAnnouncement(_announcementId: string, _expectedVersion: number): Promise<Announcement> { return this.pending("AnnouncementService.publishAnnouncement"); }

  /**
   * Archives an announcement without deleting publication history.
   * @param announcementId Announcement to archive.
   * @returns Archived Announcement.
   * @remarks Future implementation uses `AnnouncementRepository.archive`; already queued deliveries require explicit cancellation policy.
   */
  archiveAnnouncement(_announcementId: string): Promise<Announcement> { return this.pending("AnnouncementService.archiveAnnouncement"); }

  /**
   * Schedules a draft announcement for future publication.
   * @param announcementId Draft Announcement ID.
   * @param publishAt Future ISO UTC date/time.
   * @param expectedVersion Caller-observed version.
   * @returns Scheduled Announcement.
   * @remarks Publish time must precede expiry; future implementation performs a versioned repository update and queues a scheduled outbox trigger.
   */
  scheduleAnnouncement(_announcementId: string, _publishAt: IsoDateTimeString, _expectedVersion: number): Promise<Announcement> { return this.pending("AnnouncementService.scheduleAnnouncement"); }

  /**
   * Queues delivery for the announcement's exact authorized audience.
   * @param announcementId Published Announcement ID.
   * @param idempotencyKey Unique delivery-operation key.
   * @returns Completion after outbox records are committed.
   * @remarks Future implementation resolves recipients through authorized read models and appends minimal outbox events; it never sends external messages inline.
   */
  notifyStudents(_announcementId: string, _idempotencyKey: string): Promise<void> { return this.pending("AnnouncementService.notifyStudents"); }
}
