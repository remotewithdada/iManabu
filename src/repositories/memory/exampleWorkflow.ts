import type { LessonCompletionResult, EnrollmentSummary, Outbox, Progress } from "../../types";
import { NotFoundError, ValidationError } from "../../errors";
import { createMemoryBackend } from "./createMemoryBackend";

/** Observable outcome of the required package-to-completion demonstration. */
export interface MemoryWorkflowResult {
  afterPurchase: EnrollmentSummary;
  completion: LessonCompletionResult;
  afterCompletion: EnrollmentSummary;
  progress: readonly Progress[];
  outbox: readonly Outbox[];
}

/** Executes purchase → attendance → completion → deduction → progress → pending outbox entirely in memory. */
export async function runMemoryWorkflow(): Promise<MemoryWorkflowResult> {
  const backend = createMemoryBackend();
  const enrollment = backend.seed.enrollments[0];
  const session = backend.seed.sessions[0];
  if (!enrollment || !session) throw new ValidationError("Development seed is incomplete");
  const afterPurchase = await backend.services.enrollments.purchasePackage(enrollment.enrollmentId, { credits: 4, reason: "Development package", sourceType: "development_purchase", sourceId: "purchase-1", requestId: "request-purchase-1" });
  await backend.services.attendance.markPresent(session.sessionId, enrollment.enrollmentId);
  const currentSession = await backend.repositories.sessions.findById(session.sessionId);
  if (!currentSession) throw new NotFoundError("Seed session not found");
  const completion = await backend.services.lessons.completeSession(session.sessionId, { expectedVersion: currentSession.version, completedByTeacherId: session.teacherId, idempotencyKey: "complete-session-1" });
  const afterCompletion = await backend.services.enrollments.getRemainingCredits(enrollment.enrollmentId);
  const progress = await backend.repositories.progress.findByStudentId(enrollment.studentId);
  const outbox = await backend.repositories.outbox.findAll();
  return { afterPurchase, completion, afterCompletion, progress, outbox };
}
