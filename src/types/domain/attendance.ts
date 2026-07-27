import type { AttendanceStatus } from "../../constants";
import type { AuditedEntity, IsoDateTimeString } from "./common";

/** Sources from which attendance information can originate. */
export type AttendanceSource = "teacher" | "discord_proposed" | "import" | "system";

/** Charging decision attached to official attendance. */
export type ChargeDecision = "charge" | "no_charge" | "pending";

/** Official student participation outcome for one Class Session. */
export interface Attendance extends AuditedEntity {
  attendanceId: string;
  sessionId: string;
  enrollmentId: string;
  studentId: string;
  status: AttendanceStatus;
  joinedAt: IsoDateTimeString | null;
  leftAt: IsoDateTimeString | null;
  minutesAttended: number | null;
  source: AttendanceSource;
  confirmedBy: string | null;
  confirmedAt: IsoDateTimeString | null;
  chargeDecision: ChargeDecision;
  notes: string | null;
  correctionOfAttendanceId: string | null;
}

