import { describe, expect, it } from "vitest";
import { ConflictError } from "../../../src/errors";
import { createMemoryBackend } from "../../../src/repositories/memory";
import { ledgerEntryBuilder, outboxEntryBuilder, progressBuilder } from "../contracts";

describe("MemoryUnitOfWork contract", () => {
  it("commit preserves changes across participating repositories", async () => {
    const backend = createMemoryBackend();
    backend.unitOfWork.begin();
    const progress = await backend.repositories.progress.create(progressBuilder());
    await backend.repositories.balanceLedger.append(ledgerEntryBuilder());
    await backend.repositories.outbox.append(outboxEntryBuilder());
    backend.unitOfWork.commit();
    expect(await backend.repositories.progress.findById(progress.progressId)).not.toBeNull();
    expect(await backend.repositories.balanceLedger.findByEnrollmentId(ledgerEntryBuilder().enrollmentId)).toHaveLength(1);
    expect(await backend.repositories.outbox.findAll()).toHaveLength(1);
  });

  it("rollback restores session, attendance, progress, ledger, and outbox state", async () => {
    const backend = createMemoryBackend();
    const sessionBefore = backend.seed.sessions[0]!;
    const attendanceBefore = backend.seed.attendance[0]!;
    backend.unitOfWork.begin();
    await backend.repositories.sessions.update(sessionBefore.sessionId, { expectedVersion: sessionBefore.version, changes: { status: "completed", completedAt: "2026-02-02T00:00:00.000Z" } });
    await backend.repositories.attendance.update(attendanceBefore.attendanceId, { expectedVersion: attendanceBefore.version, changes: { status: "present", confirmedAt: "2026-02-02T00:00:00.000Z" } });
    await backend.repositories.progress.create(progressBuilder());
    await backend.repositories.balanceLedger.append(ledgerEntryBuilder());
    await backend.repositories.outbox.append(outboxEntryBuilder());
    backend.unitOfWork.rollback();
    expect(await backend.repositories.sessions.findById(sessionBefore.sessionId)).toEqual(sessionBefore);
    expect(await backend.repositories.attendance.findById(attendanceBefore.attendanceId)).toEqual(attendanceBefore);
    expect(await backend.repositories.progress.findAll()).toHaveLength(0);
    expect(await backend.repositories.balanceLedger.findByEnrollmentId(ledgerEntryBuilder().enrollmentId)).toHaveLength(0);
    expect(await backend.repositories.outbox.findAll()).toHaveLength(0);
  });

  it("keeps separately created backends isolated", async () => {
    const first = createMemoryBackend();
    const second = createMemoryBackend();
    await first.repositories.progress.create(progressBuilder());
    expect(await first.repositories.progress.findAll()).toHaveLength(1);
    expect(await second.repositories.progress.findAll()).toHaveLength(0);
  });

  it("rejects nested begin, commit without begin, and rollback without begin", () => {
    const backend = createMemoryBackend();
    expect(() => backend.unitOfWork.commit()).toThrow(ConflictError);
    expect(() => backend.unitOfWork.rollback()).toThrow(ConflictError);
    backend.unitOfWork.begin();
    expect(() => backend.unitOfWork.begin()).toThrow(ConflictError);
    backend.unitOfWork.rollback();
  });
});
