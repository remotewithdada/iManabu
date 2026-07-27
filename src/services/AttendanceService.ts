import type { AttendanceRepository } from "../repositories";
import type { Attendance } from "../types";
import { BaseService } from "./BaseService";
/** Coordinates future attendance eligibility, confirmation, charging, and corrections. */
export class AttendanceService extends BaseService {
  constructor(private readonly attendance: AttendanceRepository) { super(); }
  listForSession(_sessionId: string): Promise<readonly Attendance[]> { return this.pending("AttendanceService.listForSession"); }
  confirm(_attendanceId: string): Promise<Attendance> { return this.pending("AttendanceService.confirm"); }
}
