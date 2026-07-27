/** Requested lesson/session lifecycle values used by Class Sessions. */
export const LESSON_STATUS = {
  Draft: "draft",
  Scheduled: "scheduled",
  Live: "live",
  Completed: "completed",
  Archived: "archived",
} as const;

/** A Class Session lifecycle status. */
export type LessonStatus = (typeof LESSON_STATUS)[keyof typeof LESSON_STATUS];

/** Shared student lifecycle vocabulary requested for portal features. */
export const STUDENT_STATUS = {
  Active: "active",
  Paused: "paused",
  Graduated: "graduated",
  Inactive: "inactive",
} as const;

/** A shared portal-facing student lifecycle status. */
export type StudentStatus = (typeof STUDENT_STATUS)[keyof typeof STUDENT_STATUS];

/** Official attendance outcomes, including states required by the database contract. */
export const ATTENDANCE_STATUS = {
  Expected: "expected",
  Present: "present",
  Late: "late",
  Absent: "absent",
  Excused: "excused",
  NoShow: "no_show",
  Cancelled: "cancelled",
} as const;

/** An official attendance status. */
export type AttendanceStatus =
  (typeof ATTENDANCE_STATUS)[keyof typeof ATTENDANCE_STATUS];

/** Announcement publication lifecycle values. */
export const ANNOUNCEMENT_STATUS = {
  Draft: "draft",
  Scheduled: "scheduled",
  Published: "published",
  Archived: "archived",
} as const;

/** An announcement publication status. */
export type AnnouncementStatus =
  (typeof ANNOUNCEMENT_STATUS)[keyof typeof ANNOUNCEMENT_STATUS];

