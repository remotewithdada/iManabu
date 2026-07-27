import type { CreateEntityInput } from "../../../src/repositories";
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
} from "../../../src/types";

/** Fixed timestamp used by repository contract fixtures. */
export const FIXED_TIME = "2026-02-01T00:00:00.000Z";
/** Deterministic valid entity ID for fixtures that require server-owned fields. */
export const testId = (prefix: string, value: number): string => `${prefix}_${String(value).padStart(26, "0")}`;
const audit = { createdAt: FIXED_TIME, createdBy: "test", updatedAt: FIXED_TIME, updatedBy: "test", version: 1, archivedAt: null } as const;

/** Builds valid Student create input with optional overrides. */
export const studentBuilder = (overrides: Partial<CreateEntityInput<Student, "studentId">> = {}): CreateEntityInput<Student, "studentId"> => ({ status: "active", preferredName: "Test Student", legalName: "Test Student", emailNormalized: "student@example.test", phoneE164: "+639111111111", contactMethod: "email", contactHandle: "student@example.test", timezone: "Asia/Manila", locale: "en", dateOfBirth: null, guardianName: null, guardianEmail: null, guardianPhone: null, learningGoals: "Japanese", currentLevel: "Beginner", consultationId: null, onboardingStatus: "complete", ...overrides });
/** Builds a full Student fixture for seed/collision tests. */
export const studentEntityBuilder = (overrides: Partial<Student> = {}): Student => ({ studentId: testId("stu", 90), ...studentBuilder(), ...audit, ...overrides });
/** Builds valid Teacher create input. */
export const teacherBuilder = (overrides: Partial<CreateEntityInput<Teacher, "teacherId">> = {}): CreateEntityInput<Teacher, "teacherId"> => ({ status: "active", displayName: "Test Teacher", legalName: "Test Teacher", emailNormalized: "teacher@example.test", phoneE164: "+819111111111", timezone: "Asia/Tokyo", locale: "en", publicBio: null, publicImageUrl: null, defaultSessionMinutes: 60, availabilityNotes: null, canManageAllStudents: false, ...overrides });
/** Builds valid Lesson create input. */
export const lessonBuilder = (overrides: Partial<CreateEntityInput<Lesson, "lessonId">> = {}): CreateEntityInput<Lesson, "lessonId"> => ({ courseId: testId("crs", 1), lessonCode: "TEST-LESSON", title: "Test Lesson", summary: "Summary", objectives: "Objectives", teacherPlan: "Plan", studentSummary: "Student summary", sequenceNumber: 1, level: "Beginner", estimatedMinutes: 60, status: "draft", publishedAt: null, publishedBy: null, ...overrides });
/** Builds valid Class Session create input. */
export const sessionBuilder = (overrides: Partial<CreateEntityInput<ClassSession, "sessionId">> = {}): CreateEntityInput<ClassSession, "sessionId"> => ({ lessonId: testId("les", 1), courseId: testId("crs", 1), teacherId: testId("tch", 1), status: "scheduled", startsAt: "2026-09-01T10:00:00.000Z", endsAt: "2026-09-01T11:00:00.000Z", timezoneSnapshot: "Asia/Tokyo", capacity: 6, deliveryMode: "online", meetingProvider: "video", meetingReference: null, studentNotes: null, teacherNotes: null, attendanceLockedAt: null, completedAt: null, completedBy: null, completionRequestId: null, cancelledAt: null, cancelledBy: null, cancellationReason: null, ...overrides });
/** Builds valid Enrollment create input. */
export const enrollmentBuilder = (overrides: Partial<CreateEntityInput<Enrollment, "enrollmentId">> = {}): CreateEntityInput<Enrollment, "enrollmentId"> => ({ studentId: testId("stu", 1), courseId: testId("crs", 1), status: "active", startsOn: "2026-01-01", endsOn: null, initialClassCredits: 0, chargePolicy: "attended_only", priceMinor: 700, currency: "JPY", primaryTeacherId: testId("tch", 1), sourceConsultationId: null, activatedAt: FIXED_TIME, completedAt: null, cancellationReason: null, ...overrides });
/** Builds valid Attendance create input. */
export const attendanceBuilder = (overrides: Partial<CreateEntityInput<Attendance, "attendanceId">> = {}): CreateEntityInput<Attendance, "attendanceId"> => ({ sessionId: testId("ses", 1), enrollmentId: testId("enr", 1), studentId: testId("stu", 1), status: "expected", joinedAt: null, leftAt: null, minutesAttended: null, source: "teacher", confirmedBy: null, confirmedAt: null, chargeDecision: "pending", notes: null, correctionOfAttendanceId: null, ...overrides });
/** Builds valid Progress create input. */
export const progressBuilder = (overrides: Partial<CreateEntityInput<Progress, "progressId">> = {}): CreateEntityInput<Progress, "progressId"> => ({ studentId: testId("stu", 1), courseId: testId("crs", 1), targetType: "lesson", targetId: testId("les", 1), status: "in_progress", percentComplete: 0, firstStartedAt: FIXED_TIME, completedAt: null, masteredAt: null, lastPracticedAt: null, timesPracticed: 0, assessedBy: null, assessmentNote: null, evidenceSessionId: null, ...overrides });
/** Builds valid Learning Material create input. */
export const materialBuilder = (overrides: Partial<CreateEntityInput<LearningMaterial, "materialId">> = {}): CreateEntityInput<LearningMaterial, "materialId"> => ({ title: "Test Material", description: "Description", materialType: "document", storageProvider: "drive", storageReference: "file-test", courseId: testId("crs", 1), lessonId: testId("les", 1), audienceType: "lesson", visibility: "draft", publishedAt: null, expiresAt: null, downloadAllowed: true, ...overrides });
/** Builds valid Announcement create input. */
export const announcementBuilder = (overrides: Partial<CreateEntityInput<Announcement, "announcementId">> = {}): CreateEntityInput<Announcement, "announcementId"> => ({ title: "Test Announcement", bodyPlain: "Body", priority: "normal", audienceType: "all", audienceReference: null, status: "draft", publishAt: null, publishedAt: null, expiresAt: null, createdByTeacherId: testId("tch", 1), requiresAcknowledgement: false, ...overrides });
/** Builds valid Consultation create input. */
export const consultationBuilder = (overrides: Partial<CreateEntityInput<Consultation, "consultationId">> = {}): CreateEntityInput<Consultation, "consultationId"> => ({ fullName: "Prospective Student", emailNormalized: "prospect@example.test", contactMethod: "email", contactHandle: "prospect@example.test", courseInterest: "Japanese Beginner", learningGoal: "Conversation", currentLevel: "Beginner", preferredSchedule: "Evenings", status: "new", assignedTeacherId: null, studentId: null, enrollmentId: null, submittedAt: FIXED_TIME, firstContactedAt: null, decisionAt: null, dispositionReason: null, source: "test", spamScore: null, deduplicationKey: "prospect-1", ...overrides });
/** Builds append input for the Balance Ledger. */
export const ledgerEntryBuilder = (overrides: Partial<Omit<BalanceLedger, "balanceEventId" | "createdAt" | "createdBy">> = {}): Omit<BalanceLedger, "balanceEventId" | "createdAt" | "createdBy"> => ({ enrollmentId: testId("enr", 1), studentId: testId("stu", 1), deltaClasses: 4, eventKind: "purchase", sourceType: "test", sourceId: "purchase-1", effectiveAt: FIXED_TIME, reason: "Test package", reversalOfEventId: null, requestId: "request-1", ...overrides });
/** Builds append input for the pending Outbox. */
export const outboxEntryBuilder = (overrides: Partial<Omit<Outbox, "eventId" | "createdAt" | "status" | "attemptCount" | "lastAttemptAt" | "lastErrorCode" | "processedAt">> = {}): Omit<Outbox, "eventId" | "createdAt" | "status" | "attemptCount" | "lastAttemptAt" | "lastErrorCode" | "processedAt"> => ({ eventType: "test.created", entityType: "test", entityId: "test-1", payloadVersion: 1, payloadMinimal: { value: 1 }, availableAt: FIXED_TIME, idempotencyKey: "event-1", ...overrides });
