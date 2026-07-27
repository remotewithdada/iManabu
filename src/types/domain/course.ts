import type { Language } from "../../constants";
import type { AuditedEntity } from "./common";

/** Course delivery formats. */
export type CourseFormat = "group" | "private";

/** Supported ways a course can be delivered. */
export type DeliveryMode = "online" | "in_person" | "hybrid";

/** Default class-credit charging policies. */
export type ChargePolicy = "attended_only" | "attended_or_late_cancel";

/** Course publication and operational states. */
export type CourseStatus = "draft" | "active" | "inactive" | "archived";

/** Stable school offering that owns lessons and enrollments. */
export interface Course extends AuditedEntity {
  courseId: string;
  courseCode: string;
  name: string;
  description: string;
  language: Language;
  format: CourseFormat;
  deliveryMode: DeliveryMode;
  levelMin: string;
  levelMax: string;
  defaultSessionMinutes: number;
  defaultCapacity: number;
  defaultChargePolicy: ChargePolicy;
  currency: string;
  listPriceMinor: number;
  status: CourseStatus;
}

