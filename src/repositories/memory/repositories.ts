import { ConflictError, ValidationError } from "../../errors";
import type {
  Announcement,
  Attendance,
  BalanceLedger,
  ClassSession,
  Consultation,
  Enrollment,
  LearningMaterial,
  Lesson,
  Outbox,
  Progress,
  Student,
  Teacher,
} from "../../types";
import type {
  AnnouncementRepository,
  AttendanceRepository,
  BalanceLedgerRepository,
  ClassSessionRepository,
  ConsultationRepository,
  CreateEntityInput,
  EnrollmentRepository,
  LessonRepository,
  MaterialRepository,
  OutboxRepository,
  ProgressRepository,
  StudentRepository,
  TeacherRepository,
  UpdateEntityInput,
} from "..";
import { MemoryIdGenerator, MemoryRepository, type MemoryRepositoryOptions, type MemoryStoreParticipant } from "./MemoryRepository";

/** Map-backed Student repository. */
export class MemoryStudentRepository extends MemoryRepository<Student, CreateEntityInput<Student, "studentId">, UpdateEntityInput<Student>> implements StudentRepository {
  constructor(seed: readonly Student[] = [], options?: MemoryRepositoryOptions) { super("studentId", "stu", seed, options); }
  async findByEmail(email: string): Promise<Student | null> { return this.values().find((item) => item.emailNormalized === email) ?? null; }
}
/** Map-backed Teacher repository. */
export class MemoryTeacherRepository extends MemoryRepository<Teacher, CreateEntityInput<Teacher, "teacherId">, UpdateEntityInput<Teacher>> implements TeacherRepository {
  constructor(seed: readonly Teacher[] = [], options?: MemoryRepositoryOptions) { super("teacherId", "tch", seed, options); }
  async findByEmail(email: string): Promise<Teacher | null> { return this.values().find((item) => item.emailNormalized === email) ?? null; }
}
/** Map-backed Lesson repository. */
export class MemoryLessonRepository extends MemoryRepository<Lesson, CreateEntityInput<Lesson, "lessonId">, UpdateEntityInput<Lesson>> implements LessonRepository {
  constructor(seed: readonly Lesson[] = [], options?: MemoryRepositoryOptions) { super("lessonId", "les", seed, options); }
  async findByCourseId(courseId: string): Promise<readonly Lesson[]> { return this.values().filter((item) => item.courseId === courseId); }
}
/** Map-backed Class Session repository. */
export class MemoryClassSessionRepository extends MemoryRepository<ClassSession, CreateEntityInput<ClassSession, "sessionId">, UpdateEntityInput<ClassSession>> implements ClassSessionRepository {
  constructor(seed: readonly ClassSession[] = [], options?: MemoryRepositoryOptions) { super("sessionId", "ses", seed, options); }
  async findUpcoming(courseId?: string): Promise<readonly ClassSession[]> {
    return this.values().filter((item) => item.status === "scheduled" && !item.archivedAt && (!courseId || item.courseId === courseId)).sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  }
  async findLiveByTeacherId(teacherId: string): Promise<ClassSession | null> { return this.values().find((item) => item.teacherId === teacherId && item.status === "live" && !item.archivedAt) ?? null; }
  async findHistoryByLessonId(lessonId: string): Promise<readonly ClassSession[]> { return this.values().filter((item) => item.lessonId === lessonId && (item.status === "completed" || item.status === "archived" || item.cancelledAt !== null)).sort((a, b) => b.startsAt.localeCompare(a.startsAt)); }
}
/** Map-backed Attendance repository with one record per session/enrollment. */
export class MemoryAttendanceRepository extends MemoryRepository<Attendance, CreateEntityInput<Attendance, "attendanceId">, UpdateEntityInput<Attendance>> implements AttendanceRepository {
  constructor(seed: readonly Attendance[] = [], options?: MemoryRepositoryOptions) { super("attendanceId", "att", seed, options); }
  override async create(input: CreateEntityInput<Attendance, "attendanceId">): Promise<Attendance> {
    if (await this.findBySessionAndEnrollment(input.sessionId, input.enrollmentId)) throw new ConflictError("Attendance already exists for this session and enrollment");
    return super.create(input);
  }
  async findBySessionId(sessionId: string): Promise<readonly Attendance[]> { return this.values().filter((item) => item.sessionId === sessionId); }
  async findByStudentId(studentId: string): Promise<readonly Attendance[]> { return this.values().filter((item) => item.studentId === studentId); }
  async findBySessionAndEnrollment(sessionId: string, enrollmentId: string): Promise<Attendance | null> { return this.values().find((item) => item.sessionId === sessionId && item.enrollmentId === enrollmentId) ?? null; }
}
/** Map-backed Enrollment repository. */
export class MemoryEnrollmentRepository extends MemoryRepository<Enrollment, CreateEntityInput<Enrollment, "enrollmentId">, UpdateEntityInput<Enrollment>> implements EnrollmentRepository {
  constructor(seed: readonly Enrollment[] = [], options?: MemoryRepositoryOptions) { super("enrollmentId", "enr", seed, options); }
  async findByStudentId(studentId: string): Promise<readonly Enrollment[]> { return this.values().filter((item) => item.studentId === studentId); }
  async findActiveByStudentId(studentId: string): Promise<readonly Enrollment[]> { return this.values().filter((item) => item.studentId === studentId && item.status === "active" && !item.archivedAt); }
}
/** Map-backed Progress repository with one current record per student/target. */
export class MemoryProgressRepository extends MemoryRepository<Progress, CreateEntityInput<Progress, "progressId">, UpdateEntityInput<Progress>> implements ProgressRepository {
  constructor(seed: readonly Progress[] = [], options?: MemoryRepositoryOptions) { super("progressId", "prg", seed, options); }
  override async create(input: CreateEntityInput<Progress, "progressId">): Promise<Progress> {
    if (await this.findByTarget(input.studentId, input.targetType, input.targetId)) throw new ConflictError("Progress already exists for this student and target");
    return super.create(input);
  }
  async findByStudentId(studentId: string): Promise<readonly Progress[]> { return this.values().filter((item) => item.studentId === studentId); }
  async findByTarget(studentId: string, targetType: Progress["targetType"], targetId: string): Promise<Progress | null> { return this.values().find((item) => item.studentId === studentId && item.targetType === targetType && item.targetId === targetId) ?? null; }
}
/** Map-backed Learning Material repository. */
export class MemoryMaterialRepository extends MemoryRepository<LearningMaterial, CreateEntityInput<LearningMaterial, "materialId">, UpdateEntityInput<LearningMaterial>> implements MaterialRepository {
  constructor(seed: readonly LearningMaterial[] = [], options?: MemoryRepositoryOptions) { super("materialId", "mat", seed, options); }
  async findByCourseId(courseId: string): Promise<readonly LearningMaterial[]> { return this.values().filter((item) => item.courseId === courseId); }
  async findByLessonId(lessonId: string): Promise<readonly LearningMaterial[]> { return this.values().filter((item) => item.lessonId === lessonId); }
}
/** Map-backed Announcement repository. */
export class MemoryAnnouncementRepository extends MemoryRepository<Announcement, CreateEntityInput<Announcement, "announcementId">, UpdateEntityInput<Announcement>> implements AnnouncementRepository {
  constructor(seed: readonly Announcement[] = [], options?: MemoryRepositoryOptions) { super("announcementId", "ann", seed, options); }
  async findByStatus(status: Announcement["status"]): Promise<readonly Announcement[]> { return this.values().filter((item) => item.status === status); }
}
/** Map-backed Consultation repository. */
export class MemoryConsultationRepository extends MemoryRepository<Consultation, CreateEntityInput<Consultation, "consultationId">, UpdateEntityInput<Consultation>> implements ConsultationRepository {
  constructor(seed: readonly Consultation[] = [], options?: MemoryRepositoryOptions) { super("consultationId", "con", seed, options); }
  async findByStatus(status: Consultation["status"]): Promise<readonly Consultation[]> { return this.values().filter((item) => item.status === status); }
  async findByDeduplicationKey(key: string): Promise<readonly Consultation[]> { return this.values().filter((item) => item.deduplicationKey === key); }
}

const clone = <T>(value: T): T => structuredClone(value);

/** Append-only Map-backed Balance Ledger repository. */
export class MemoryBalanceLedgerRepository implements BalanceLedgerRepository, MemoryStoreParticipant {
  private records = new Map<string, BalanceLedger>();
  private readonly ids = new MemoryIdGenerator();
  constructor(seed: readonly BalanceLedger[] = [], private readonly now = () => new Date().toISOString(), private readonly actorId = "memory") {
    for (const item of seed) { if (this.records.has(item.balanceEventId)) throw new ConflictError(`Duplicate seed ID: ${item.balanceEventId}`); this.records.set(item.balanceEventId, clone(item)); }
  }
  async findById(id: string): Promise<BalanceLedger | null> { return this.records.has(id) ? clone(this.records.get(id)!) : null; }
  async findByEnrollmentId(id: string): Promise<readonly BalanceLedger[]> { return [...this.records.values()].filter((item) => item.enrollmentId === id).map(clone); }
  async findBySource(type: string, id: string): Promise<BalanceLedger | null> { return [...this.records.values()].find((item) => item.sourceType === type && item.sourceId === id) ?? null; }
  async append(input: Omit<BalanceLedger, "balanceEventId" | "createdAt" | "createdBy">): Promise<BalanceLedger> {
    const duplicate = [...this.records.values()].find((item) => item.sourceType === input.sourceType && item.sourceId === input.sourceId && item.eventKind === input.eventKind);
    if (duplicate) return clone(duplicate);
    const entity: BalanceLedger = { ...input, balanceEventId: this.ids.generate("bal"), createdAt: this.now(), createdBy: this.actorId };
    if (this.records.has(entity.balanceEventId)) throw new ConflictError("Duplicate balance event ID");
    this.records.set(entity.balanceEventId, clone(entity)); return clone(entity);
  }
  snapshot(): unknown { return clone([...this.records.entries()]); }
  restore(snapshot: unknown): void { if (!Array.isArray(snapshot)) throw new ValidationError("Invalid ledger snapshot"); this.records = new Map(snapshot as [string, BalanceLedger][]); }
}

/** Pending-only Map-backed Outbox repository; it never performs delivery. */
export class MemoryOutboxRepository implements OutboxRepository, MemoryStoreParticipant {
  private records = new Map<string, Outbox>();
  private readonly ids = new MemoryIdGenerator();
  constructor(seed: readonly Outbox[] = [], private readonly now = () => new Date().toISOString()) {
    for (const item of seed) { if (this.records.has(item.eventId)) throw new ConflictError(`Duplicate seed ID: ${item.eventId}`); this.records.set(item.eventId, clone(item)); }
  }
  async findByIdempotencyKey(key: string): Promise<Outbox | null> { return [...this.records.values()].find((item) => item.idempotencyKey === key) ?? null; }
  async append(input: Omit<Outbox, "eventId" | "createdAt" | "status" | "attemptCount" | "lastAttemptAt" | "lastErrorCode" | "processedAt">): Promise<Outbox> {
    const existing = await this.findByIdempotencyKey(input.idempotencyKey); if (existing) return clone(existing);
    const entity: Outbox = { ...input, eventId: this.ids.generate("evt"), status: "pending", attemptCount: 0, lastAttemptAt: null, lastErrorCode: null, processedAt: null, createdAt: this.now() };
    if (this.records.has(entity.eventId)) throw new ConflictError("Duplicate outbox event ID"); this.records.set(entity.eventId, clone(entity)); return clone(entity);
  }
  async findAll(): Promise<readonly Outbox[]> { return [...this.records.values()].map(clone); }
  snapshot(): unknown { return clone([...this.records.entries()]); }
  restore(snapshot: unknown): void { if (!Array.isArray(snapshot)) throw new ValidationError("Invalid outbox snapshot"); this.records = new Map(snapshot as [string, Outbox][]); }
}
