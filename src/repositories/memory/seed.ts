import type { Attendance, ClassSession, Course, Enrollment, Lesson, Student, Teacher } from "../../types";

const CREATED_AT = "2026-01-01T00:00:00.000Z";
const entityId = (prefix: string, value: number): string => `${prefix}_${String(value).padStart(26, "0")}`;
const audit = { createdAt: CREATED_AT, createdBy: "seed", updatedAt: CREATED_AT, updatedBy: "seed", version: 1, archivedAt: null } as const;

/** Complete deterministic development seed used by the memory backend factory. */
export interface DevelopmentSeed {
  teachers: readonly Teacher[];
  students: readonly Student[];
  courses: readonly Course[];
  lessons: readonly Lesson[];
  sessions: readonly ClassSession[];
  enrollments: readonly Enrollment[];
  attendance: readonly Attendance[];
}

const teacher: Teacher = { teacherId: entityId("tch", 1), status: "active", displayName: "Teacher Hidemi", legalName: "Hidemi", emailNormalized: "hidemi@imanabu.test", phoneE164: "+819000000001", timezone: "Asia/Tokyo", locale: "en", publicBio: "Japanese and English teacher at iManabu", publicImageUrl: null, defaultSessionMinutes: 60, availabilityNotes: null, canManageAllStudents: true, ...audit };

const student = (number: number, name: string): Student => ({ studentId: entityId("stu", number), status: "active", preferredName: name, legalName: name, emailNormalized: `${name.toLowerCase()}@example.test`, phoneE164: `+63900000000${number}`, contactMethod: "email", contactHandle: `${name.toLowerCase()}@example.test`, timezone: "Asia/Manila", locale: "en", dateOfBirth: null, guardianName: null, guardianEmail: null, guardianPhone: null, learningGoals: "Practical Japanese conversation", currentLevel: "Beginner", consultationId: null, onboardingStatus: "complete", ...audit });

const course: Course = { courseId: entityId("crs", 1), courseCode: "JP-BEGINNER", name: "Japanese Beginner", description: "Foundational practical Japanese", language: "ja", format: "group", deliveryMode: "online", levelMin: "Beginner", levelMax: "Elementary", defaultSessionMinutes: 60, defaultCapacity: 6, defaultChargePolicy: "attended_only", currency: "JPY", listPriceMinor: 700, status: "active", ...audit };
const lesson: Lesson = { lessonId: entityId("les", 1), courseId: course.courseId, lessonCode: "JP-B-001", title: "First Introductions", summary: "Introduce yourself in Japanese", objectives: "Use basic greetings and self-introductions", teacherPlan: "Model, guided practice, pair practice", studentSummary: "Practice greetings and introductions", sequenceNumber: 1, level: "Beginner", estimatedMinutes: 60, status: "published", publishedAt: CREATED_AT, publishedBy: teacher.teacherId, ...audit };
const session: ClassSession = { sessionId: entityId("ses", 1), lessonId: lesson.lessonId, courseId: course.courseId, teacherId: teacher.teacherId, status: "live", startsAt: "2026-07-27T10:00:00.000Z", endsAt: "2026-07-27T11:00:00.000Z", timezoneSnapshot: "Asia/Tokyo", capacity: 6, deliveryMode: "online", meetingProvider: "video", meetingReference: "development-only", studentNotes: null, teacherNotes: null, attendanceLockedAt: null, completedAt: null, completedBy: null, completionRequestId: null, cancelledAt: null, cancelledBy: null, cancellationReason: null, ...audit };
const enrollment: Enrollment = { enrollmentId: entityId("enr", 1), studentId: entityId("stu", 1), courseId: course.courseId, status: "active", startsOn: "2026-07-01", endsOn: null, initialClassCredits: 0, chargePolicy: "attended_only", priceMinor: 700, currency: "JPY", primaryTeacherId: teacher.teacherId, sourceConsultationId: null, activatedAt: CREATED_AT, completedAt: null, cancellationReason: null, ...audit };
const attendance: Attendance = { attendanceId: entityId("att", 1), sessionId: session.sessionId, enrollmentId: enrollment.enrollmentId, studentId: enrollment.studentId, status: "expected", joinedAt: null, leftAt: null, minutesAttended: null, source: "teacher", confirmedBy: null, confirmedAt: null, chargeDecision: "pending", notes: null, correctionOfAttendanceId: null, ...audit };

/** Teacher Hidemi, three students, one Japanese course/lesson/session, one enrollment, and one expected attendance record. */
export const developmentSeed: DevelopmentSeed = {
  teachers: [teacher],
  students: [student(1, "Aiko"), student(2, "Ben"), student(3, "Cara")],
  courses: [course],
  lessons: [lesson],
  sessions: [session],
  enrollments: [enrollment],
  attendance: [attendance],
};
