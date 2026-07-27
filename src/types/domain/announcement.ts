import type { AnnouncementStatus } from "../../constants";
import type { AuditedEntity, IsoDateTimeString } from "./common";

/** Announcement urgency values. */
export type AnnouncementPriority = "normal" | "important" | "urgent";

/** Announcement audience scopes. */
export type AnnouncementAudienceType = "all" | "role" | "course" | "selected";

/** Canonical notice and its publication window. */
export interface Announcement extends AuditedEntity {
  announcementId: string;
  title: string;
  bodyPlain: string;
  priority: AnnouncementPriority;
  audienceType: AnnouncementAudienceType;
  audienceReference: string | null;
  status: AnnouncementStatus;
  publishAt: IsoDateTimeString | null;
  publishedAt: IsoDateTimeString | null;
  expiresAt: IsoDateTimeString | null;
  createdByTeacherId: string;
  requiresAcknowledgement: boolean;
}

