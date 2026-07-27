import type { LessonStatus } from "../../constants";
import type { DeliveryMode } from "./course";
import type { AuditedEntity, IsoDateTimeString } from "./common";

/** Supported meeting providers for a Class Session. */
export type MeetingProvider = "discord" | "video" | "in_person" | "other";

/** Dated, staffed teaching event at the center of portal operations. */
export interface ClassSession extends AuditedEntity {
  sessionId: string;
  lessonId: string;
  courseId: string;
  teacherId: string;
  status: LessonStatus;
  startsAt: IsoDateTimeString;
  endsAt: IsoDateTimeString;
  timezoneSnapshot: string;
  capacity: number;
  deliveryMode: DeliveryMode;
  meetingProvider: MeetingProvider;
  meetingReference: string | null;
  studentNotes: string | null;
  teacherNotes: string | null;
  attendanceLockedAt: IsoDateTimeString | null;
  completedAt: IsoDateTimeString | null;
  completedBy: string | null;
  completionRequestId: string | null;
  cancelledAt: IsoDateTimeString | null;
  cancelledBy: string | null;
  cancellationReason: string | null;
}

