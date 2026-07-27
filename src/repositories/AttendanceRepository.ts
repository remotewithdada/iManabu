import type { Attendance } from "../types";
import type { CreateEntityInput, Repository, UpdateEntityInput } from "./Repository";
/** Persistence boundary for official attendance records. */
export interface AttendanceRepository extends Repository<Attendance, CreateEntityInput<Attendance, "attendanceId">, UpdateEntityInput<Attendance>> {
  findBySessionId(sessionId: string): Promise<readonly Attendance[]>;
  findByStudentId(studentId: string): Promise<readonly Attendance[]>;
  findBySessionAndEnrollment(sessionId: string, enrollmentId: string): Promise<Attendance | null>;
}
