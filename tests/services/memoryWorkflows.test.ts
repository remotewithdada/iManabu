import { describe, expect, it } from "vitest";
import { createMemoryBackend, runMemoryWorkflow } from "../../src/repositories/memory";

const purchaseAndAttend = async () => {
  const backend = createMemoryBackend();
  const enrollment = backend.seed.enrollments[0]!;
  const session = backend.seed.sessions[0]!;
  const afterPurchase = await backend.services.enrollments.purchasePackage(enrollment.enrollmentId, { credits: 4, reason: "Contract test package", sourceType: "test_purchase", sourceId: "purchase-success", requestId: "request-success" });
  await backend.services.attendance.markPresent(session.sessionId, enrollment.enrollmentId);
  return { backend, enrollment, session, afterPurchase };
};

describe("memory service workflow regression", () => {
  it("completes a present student's session with one deduction, progress, and pending events", async () => {
    const { backend, enrollment, session, afterPurchase } = await purchaseAndAttend();
    const current = await backend.repositories.sessions.findById(session.sessionId);
    const result = await backend.services.lessons.completeSession(session.sessionId, { expectedVersion: current!.version, completedByTeacherId: session.teacherId, idempotencyKey: "completion-success" });
    const balance = await backend.services.enrollments.getRemainingCredits(enrollment.enrollmentId);
    const completed = await backend.repositories.sessions.findById(session.sessionId);
    const progress = await backend.repositories.progress.findByStudentId(enrollment.studentId);
    const events = await backend.repositories.outbox.findAll();

    expect(afterPurchase.remainingCredits).toBe(4);
    expect(balance.remainingCredits).toBe(3);
    expect(result.creditsDeducted).toBe(1);
    expect(result.attendance.finalized).toBe(true);
    expect(result.attendance.present).toBe(1);
    expect(completed?.status).toBe("completed");
    expect(progress).toHaveLength(1);
    expect(progress[0]?.timesPracticed).toBe(1);
    expect(result.events.map((event) => event.eventType)).toEqual(expect.arrayContaining(["credits.deducted", "progress.unlocked", "attendance.confirmed", "session.completed"]));
    expect(events.map((event) => event.eventType)).toEqual(["credits.adjusted", "credits.deducted", "progress.unlocked", "attendance.confirmed", "session.completed"]);
    expect(events.every((event) => event.status === "pending")).toBe(true);
  });

  it("makes a completion retry idempotent", async () => {
    const { backend, enrollment, session } = await purchaseAndAttend();
    let current = await backend.repositories.sessions.findById(session.sessionId);
    await backend.services.lessons.completeSession(session.sessionId, { expectedVersion: current!.version, completedByTeacherId: session.teacherId, idempotencyKey: "completion-retry" });
    const firstOutbox = await backend.repositories.outbox.findAll();
    current = await backend.repositories.sessions.findById(session.sessionId);
    await backend.services.lessons.completeSession(session.sessionId, { expectedVersion: current!.version, completedByTeacherId: session.teacherId, idempotencyKey: "completion-retry" });
    const balance = await backend.services.enrollments.getRemainingCredits(enrollment.enrollmentId);
    const progress = await backend.repositories.progress.findByStudentId(enrollment.studentId);
    expect(balance.remainingCredits).toBe(3);
    expect(await backend.repositories.balanceLedger.findByEnrollmentId(enrollment.enrollmentId)).toHaveLength(2);
    expect(progress[0]?.timesPracticed).toBe(1);
    expect(await backend.repositories.outbox.findAll()).toEqual(firstOutbox);
    expect(current?.status).toBe("completed");
  });

  it("rolls back every completion mutation when credits are insufficient", async () => {
    const backend = createMemoryBackend();
    const enrollment = backend.seed.enrollments[0]!;
    const session = backend.seed.sessions[0]!;
    await backend.services.attendance.markPresent(session.sessionId, enrollment.enrollmentId);
    const current = await backend.repositories.sessions.findById(session.sessionId);
    await expect(backend.services.lessons.completeSession(session.sessionId, { expectedVersion: current!.version, completedByTeacherId: session.teacherId, idempotencyKey: "completion-fails" })).rejects.toMatchObject({ code: "CONFLICT" });
    const restoredSession = await backend.repositories.sessions.findById(session.sessionId);
    const restoredAttendance = await backend.repositories.attendance.findBySessionAndEnrollment(session.sessionId, enrollment.enrollmentId);
    expect(restoredSession?.status).toBe("live");
    expect(restoredAttendance?.confirmedAt).toBeNull();
    expect(restoredAttendance?.chargeDecision).toBe("pending");
    expect(await backend.repositories.balanceLedger.findByEnrollmentId(enrollment.enrollmentId)).toHaveLength(0);
    expect(await backend.repositories.progress.findByStudentId(enrollment.studentId)).toHaveLength(0);
    expect(await backend.repositories.outbox.findAll()).toHaveLength(0);
  });

  it.each([
    ["present", 1, 1],
    ["absent", 0, 2],
    ["excused", 0, 2],
    ["late", 0, 2],
  ] as const)("applies the current %s attendance credit rule", async (status, deduction, remaining) => {
    const backend = createMemoryBackend();
    const enrollment = backend.seed.enrollments[0]!;
    const session = backend.seed.sessions[0]!;
    await backend.services.enrollments.purchasePackage(enrollment.enrollmentId, { credits: 2, reason: "Rule test", sourceType: "rule", sourceId: `rule-${status}`, requestId: `request-${status}` });
    if (status === "present") await backend.services.attendance.markPresent(session.sessionId, enrollment.enrollmentId);
    if (status === "absent") await backend.services.attendance.markAbsent(session.sessionId, enrollment.enrollmentId);
    if (status === "excused") await backend.services.attendance.markExcused(session.sessionId, enrollment.enrollmentId);
    if (status === "late") await backend.services.attendance.bulkAttendance(session.sessionId, [{ enrollmentId: enrollment.enrollmentId, status: "late" }]);
    const current = await backend.repositories.sessions.findById(session.sessionId);
    const result = await backend.services.lessons.completeSession(session.sessionId, { expectedVersion: current!.version, completedByTeacherId: session.teacherId, idempotencyKey: `completion-${status}` });
    expect(result.creditsDeducted).toBe(deduction);
    expect((await backend.services.enrollments.getRemainingCredits(enrollment.enrollmentId)).remainingCredits).toBe(remaining);
    if (status === "late") expect((await backend.services.attendance.calculateAttendanceRate(enrollment.studentId)).percentage).toBe(100);
  });

  it("keeps the executable TASK-003 example valid", async () => {
    const result = await runMemoryWorkflow();
    expect(result.afterPurchase.remainingCredits).toBe(4);
    expect(result.afterCompletion.remainingCredits).toBe(3);
    expect(result.outbox.at(-1)?.eventType).toBe("session.completed");
  });
});
