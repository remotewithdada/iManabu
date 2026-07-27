import type { AuditedEntity, IsoDateTimeString } from "./common";

/** Supported learning material formats. */
export type MaterialType = "document" | "worksheet" | "video" | "audio" | "link" | "other";

/** Supported material storage providers. */
export type StorageProvider = "drive" | "external_url";

/** Material audience scopes. */
export type MaterialAudienceType = "all_students" | "course" | "lesson" | "selected";

/** Material visibility states. */
export type MaterialVisibility = "draft" | "published" | "archived";

/** Metadata and visibility rules for a learning resource. */
export interface LearningMaterial extends AuditedEntity {
  materialId: string;
  title: string;
  description: string;
  materialType: MaterialType;
  storageProvider: StorageProvider;
  storageReference: string;
  courseId: string | null;
  lessonId: string | null;
  audienceType: MaterialAudienceType;
  visibility: MaterialVisibility;
  publishedAt: IsoDateTimeString | null;
  expiresAt: IsoDateTimeString | null;
  downloadAllowed: boolean;
}

