import { describe, expect, it } from "vitest";
import { ConflictError } from "../../../src/errors";
import { createMemoryBackend, MemoryStudentRepository } from "../../../src/repositories/memory";
import type { Announcement, Attendance, ClassSession, Consultation, Enrollment, LearningMaterial, Lesson, Progress, Student, Teacher } from "../../../src/types";
import type { IdGenerator } from "../../../src/utils";
import {
  announcementBuilder,
  attendanceBuilder,
  consultationBuilder,
  enrollmentBuilder,
  ledgerEntryBuilder,
  lessonBuilder,
  materialBuilder,
  outboxEntryBuilder,
  progressBuilder,
  registerEntityRepositoryContract,
  sessionBuilder,
  studentBuilder,
  studentEntityBuilder,
  teacherBuilder,
  testId,
  type RepositoryTestContextFactory,
} from "../contracts";

const memoryContext: RepositoryTestContextFactory = () => {
  const backend = createMemoryBackend();
  return {
    students: backend.repositories.students,
    teachers: backend.repositories.teachers,
    lessons: backend.repositories.lessons,
    classSessions: backend.repositories.sessions,
    attendance: backend.repositories.attendance,
    enrollments: backend.repositories.enrollments,
    progress: backend.repositories.progress,
    materials: backend.repositories.materials,
    announcements: backend.repositories.announcements,
    consultations: backend.repositories.consultations,
    balanceLedger: backend.repositories.balanceLedger,
    outbox: backend.repositories.outbox,
    unitOfWork: backend.unitOfWork,
    reset: () => undefined,
  };
};

registerEntityRepositoryContract<Student, ReturnType<typeof studentBuilder>>(memoryContext, { name: "Student", repository: (c) => c.students, createInput: studentBuilder, idOf: (e) => e.studentId, updatedChanges: { preferredName: "Updated Student" }, observed: (e) => e.preferredName, mutateReturned: (e) => { e.preferredName = "mutated"; }, mutateInput: (e) => { e.preferredName = "mutated"; }, observedInput: (e) => e.preferredName });
registerEntityRepositoryContract<Teacher, ReturnType<typeof teacherBuilder>>(memoryContext, { name: "Teacher", repository: (c) => c.teachers, createInput: teacherBuilder, idOf: (e) => e.teacherId, updatedChanges: { displayName: "Updated Teacher" }, observed: (e) => e.displayName, mutateReturned: (e) => { e.displayName = "mutated"; }, mutateInput: (e) => { e.displayName = "mutated"; }, observedInput: (e) => e.displayName });
registerEntityRepositoryContract<Lesson, ReturnType<typeof lessonBuilder>>(memoryContext, { name: "Lesson", repository: (c) => c.lessons, createInput: lessonBuilder, idOf: (e) => e.lessonId, updatedChanges: { title: "Updated Lesson" }, observed: (e) => e.title, mutateReturned: (e) => { e.title = "mutated"; }, mutateInput: (e) => { e.title = "mutated"; }, observedInput: (e) => e.title });
registerEntityRepositoryContract<ClassSession, ReturnType<typeof sessionBuilder>>(memoryContext, { name: "Class Session", repository: (c) => c.classSessions, createInput: sessionBuilder, idOf: (e) => e.sessionId, updatedChanges: { status: "live" }, observed: (e) => e.status, mutateReturned: (e) => { e.status = "completed"; }, mutateInput: (e) => { e.status = "live"; }, observedInput: (e) => e.status });
registerEntityRepositoryContract<Attendance, ReturnType<typeof attendanceBuilder>>(memoryContext, { name: "Attendance", repository: (c) => c.attendance, createInput: () => attendanceBuilder({ enrollmentId: testId("enr", 90), studentId: testId("stu", 90) }), secondCreateInput: () => attendanceBuilder({ enrollmentId: testId("enr", 91), studentId: testId("stu", 91) }), idOf: (e) => e.attendanceId, updatedChanges: { status: "present" }, observed: (e) => e.status, mutateReturned: (e) => { e.status = "absent"; }, mutateInput: (e) => { e.status = "present"; }, observedInput: (e) => e.status });
registerEntityRepositoryContract<Enrollment, ReturnType<typeof enrollmentBuilder>>(memoryContext, { name: "Enrollment", repository: (c) => c.enrollments, createInput: enrollmentBuilder, idOf: (e) => e.enrollmentId, updatedChanges: { status: "paused" }, observed: (e) => e.status, mutateReturned: (e) => { e.status = "cancelled"; }, mutateInput: (e) => { e.status = "paused"; }, observedInput: (e) => e.status });
registerEntityRepositoryContract<Progress, ReturnType<typeof progressBuilder>>(memoryContext, { name: "Progress", repository: (c) => c.progress, createInput: progressBuilder, secondCreateInput: () => progressBuilder({ targetId: testId("les", 91) }), idOf: (e) => e.progressId, updatedChanges: { percentComplete: 50 }, observed: (e) => e.percentComplete, mutateReturned: (e) => { e.percentComplete = 99; }, mutateInput: (e) => { e.percentComplete = 25; }, observedInput: (e) => e.percentComplete });
registerEntityRepositoryContract<LearningMaterial, ReturnType<typeof materialBuilder>>(memoryContext, { name: "Material", repository: (c) => c.materials, createInput: materialBuilder, idOf: (e) => e.materialId, updatedChanges: { title: "Updated Material" }, observed: (e) => e.title, mutateReturned: (e) => { e.title = "mutated"; }, mutateInput: (e) => { e.title = "mutated"; }, observedInput: (e) => e.title });
registerEntityRepositoryContract<Announcement, ReturnType<typeof announcementBuilder>>(memoryContext, { name: "Announcement", repository: (c) => c.announcements, createInput: announcementBuilder, idOf: (e) => e.announcementId, updatedChanges: { status: "scheduled" }, observed: (e) => e.status, mutateReturned: (e) => { e.status = "archived"; }, mutateInput: (e) => { e.status = "scheduled"; }, observedInput: (e) => e.status });
registerEntityRepositoryContract<Consultation, ReturnType<typeof consultationBuilder>>(memoryContext, { name: "Consultation", repository: (c) => c.consultations, createInput: consultationBuilder, idOf: (e) => e.consultationId, updatedChanges: { assignedTeacherId: testId("tch", 1) }, observed: (e) => e.assignedTeacherId, mutateReturned: (e) => { e.assignedTeacherId = "mutated"; }, mutateInput: (e) => { e.assignedTeacherId = "mutated"; }, observedInput: (e) => e.assignedTeacherId });

describe("memory relationship query contracts", () => {
  it("supports Student and Teacher email lookup", async () => {
    const context = memoryContext();
    const student = await context.students.create(studentBuilder());
    const teacher = await context.teachers.create(teacherBuilder());
    expect((await context.students.findByEmail(student.emailNormalized))?.studentId).toBe(student.studentId);
    expect((await context.teachers.findByEmail(teacher.emailNormalized))?.teacherId).toBe(teacher.teacherId);
  });

  it("queries Lessons and Sessions through declared relationships", async () => {
    const context = memoryContext();
    const lesson = await context.lessons.create(lessonBuilder({ courseId: testId("crs", 44) }));
    expect((await context.lessons.findByCourseId(testId("crs", 44))).map((e) => e.lessonId)).toContain(lesson.lessonId);
    const upcoming = await context.classSessions.create(sessionBuilder({ lessonId: lesson.lessonId, courseId: testId("crs", 44) }));
    expect((await context.classSessions.findUpcoming(testId("crs", 44))).map((e) => e.sessionId)).toContain(upcoming.sessionId);
    expect((await context.classSessions.findLiveByTeacherId(testId("tch", 1)))?.status).toBe("live");
    const completed = await context.classSessions.create(sessionBuilder({ lessonId: lesson.lessonId, status: "completed", completedAt: "2026-09-01T11:00:00.000Z" }));
    expect((await context.classSessions.findHistoryByLessonId(lesson.lessonId)).map((e) => e.sessionId)).toContain(completed.sessionId);
  });

  it("enforces Attendance and Progress unique relationships and query contracts", async () => {
    const context = memoryContext();
    const attendance = await context.attendance.create(attendanceBuilder({ enrollmentId: testId("enr", 77), studentId: testId("stu", 77) }));
    await expect(context.attendance.create(attendanceBuilder({ enrollmentId: attendance.enrollmentId, studentId: attendance.studentId }))).rejects.toBeInstanceOf(ConflictError);
    expect((await context.attendance.findBySessionId(attendance.sessionId)).find((item) => item.attendanceId === attendance.attendanceId)).toBeDefined();
    expect((await context.attendance.findByStudentId(attendance.studentId)).find((item) => item.attendanceId === attendance.attendanceId)).toBeDefined();
    const progress = await context.progress.create(progressBuilder({ studentId: testId("stu", 77), targetId: testId("les", 77) }));
    await expect(context.progress.create(progressBuilder({ studentId: progress.studentId, targetId: progress.targetId }))).rejects.toBeInstanceOf(ConflictError);
    expect((await context.progress.findByTarget(progress.studentId, "lesson", progress.targetId))?.progressId).toBe(progress.progressId);
    expect((await context.progress.findByStudentId(progress.studentId))[0]?.progressId).toBe(progress.progressId);
  });

  it("queries Enrollment, Material, Announcement, and Consultation fields", async () => {
    const context = memoryContext();
    const enrollment = await context.enrollments.create(enrollmentBuilder({ studentId: testId("stu", 66), courseId: testId("crs", 66) }));
    expect((await context.enrollments.findByStudentId(enrollment.studentId))[0]?.enrollmentId).toBe(enrollment.enrollmentId);
    expect((await context.enrollments.findActiveByStudentId(enrollment.studentId))[0]?.enrollmentId).toBe(enrollment.enrollmentId);
    const material = await context.materials.create(materialBuilder({ courseId: testId("crs", 66), lessonId: testId("les", 66) }));
    expect((await context.materials.findByCourseId(testId("crs", 66)))[0]?.materialId).toBe(material.materialId);
    expect((await context.materials.findByLessonId(testId("les", 66)))[0]?.materialId).toBe(material.materialId);
    const announcement = await context.announcements.create(announcementBuilder({ status: "scheduled" }));
    expect((await context.announcements.findByStatus("scheduled"))[0]?.announcementId).toBe(announcement.announcementId);
    const consultation = await context.consultations.create(consultationBuilder({ status: "contacted", deduplicationKey: "dedupe-66" }));
    expect((await context.consultations.findByStatus("contacted"))[0]?.consultationId).toBe(consultation.consultationId);
    expect((await context.consultations.findByDeduplicationKey("dedupe-66"))[0]?.consultationId).toBe(consultation.consultationId);
  });
});

describe("append-only repository contracts", () => {
  it("keeps Balance Ledger entries ordered, idempotent, and defensively cloned", async () => {
    const repository = memoryContext().balanceLedger;
    const first = await repository.append(ledgerEntryBuilder());
    const duplicate = await repository.append(ledgerEntryBuilder({ deltaClasses: 99 }));
    const second = await repository.append(ledgerEntryBuilder({ sourceId: "purchase-2", requestId: "request-2", deltaClasses: 2 }));
    expect(duplicate.balanceEventId).toBe(first.balanceEventId);
    expect((await repository.findByEnrollmentId(first.enrollmentId)).map((e) => e.balanceEventId)).toEqual([first.balanceEventId, second.balanceEventId]);
    first.reason = "mutated";
    expect((await repository.findById(first.balanceEventId))?.reason).toBe("Test package");
  });

  it("creates pending Outbox entries, preserves order, and enforces idempotency", async () => {
    const repository = memoryContext().outbox;
    const first = await repository.append(outboxEntryBuilder());
    const duplicate = await repository.append(outboxEntryBuilder({ payloadMinimal: { value: 99 } }));
    const second = await repository.append(outboxEntryBuilder({ idempotencyKey: "event-2", entityId: "test-2" }));
    expect(first.status).toBe("pending");
    expect(first.attemptCount).toBe(0);
    expect(duplicate.eventId).toBe(first.eventId);
    expect((await repository.findAll()).map((e) => e.eventId)).toEqual([first.eventId, second.eventId]);
    (first.payloadMinimal as { value: number }).value = 500;
    expect((await repository.findByIdempotencyKey("event-1"))?.payloadMinimal).toEqual({ value: 1 });
  });
});

describe("memory-only collision protection", () => {
  it("rejects duplicate seed IDs", () => {
    const duplicate = studentEntityBuilder();
    expect(() => new MemoryStudentRepository([duplicate, structuredClone(duplicate)])).toThrow(ConflictError);
  });

  it("rejects a generated-ID collision after bounded retries", async () => {
    const fixed: IdGenerator = { generate: () => testId("stu", 99) };
    const repository = new MemoryStudentRepository([], { idGenerator: fixed });
    await repository.create(studentBuilder());
    await expect(repository.create(studentBuilder({ emailNormalized: "other@example.test" }))).rejects.toBeInstanceOf(ConflictError);
  });
});
