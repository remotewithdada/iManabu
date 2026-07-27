import { ConflictError, ValidationError } from "../errors";
import type { UnitOfWork } from "../lib";
import type { BalanceLedgerRepository, ConsultationRepository, CreateEntityInput, EnrollmentRepository, OutboxRepository, StudentRepository, TeacherRepository } from "../repositories";
import type { Consultation, ConsultationSummary, Enrollment, Student } from "../types";
import { BaseService } from "./BaseService";
import { nowIso, rejectArchived, requireEntity } from "./service-utils";

/** Inputs required for one idempotent consultation conversion. */
export interface ConvertConsultationInput { student: CreateEntityInput<Student, "studentId">; enrollment: CreateEntityInput<Enrollment, "enrollmentId">; idempotencyKey: string; }
/** Dependencies required for consultation review, conversion, opening credit, and onboarding. */
export interface ConsultationServiceDependencies { consultations: ConsultationRepository; students: StudentRepository; teachers: TeacherRepository; enrollments: EnrollmentRepository; balanceLedger: BalanceLedgerRepository; outbox: OutboxRepository; unitOfWork: UnitOfWork; }

/** Implements consultation approval, conversion, assignment, and welcome queueing. */
export class ConsultationService extends BaseService {
  constructor(private readonly dependencies: ConsultationServiceDependencies) { super(); }
  /** Approves a reviewable consultation and queues the approval domain event. */
  async approveConsultation(id: string, teacherId: string, expectedVersion: number): Promise<Consultation> { const consultation = requireEntity(await this.dependencies.consultations.findById(id), "Consultation"); rejectArchived(consultation, "Consultation"); if (["accepted", "declined", "closed"].includes(consultation.status)) throw new ConflictError("Consultation is already terminal"); requireEntity(await this.dependencies.teachers.findById(teacherId), "Teacher"); const updated = await this.dependencies.consultations.update(id, { expectedVersion, changes: { status: "accepted", assignedTeacherId: teacherId, decisionAt: nowIso() } }); await this.dependencies.outbox.append({ eventType: "consultation.approved", entityType: "consultation", entityId: id, payloadVersion: 1, payloadMinimal: { consultationId: id, approvedByTeacherId: teacherId }, availableAt: nowIso(), idempotencyKey: `consultation-approved:${id}` }); return updated; }
  /** Rejects a consultation with a required reason while preserving history. */
  async rejectConsultation(id: string, reason: string, expectedVersion: number): Promise<Consultation> { if (!reason.trim()) throw new ValidationError("Rejection reason is required"); const item = requireEntity(await this.dependencies.consultations.findById(id), "Consultation"); rejectArchived(item, "Consultation"); if (item.status === "accepted") throw new ConflictError("An accepted consultation cannot be rejected"); return this.dependencies.consultations.update(id, { expectedVersion, changes: { status: "declined", dispositionReason: reason, decisionAt: nowIso() } }); }

  /** Atomically creates Student, Enrollment, opening ledger credit, consultation links, and a pending welcome event. */
  async convertToStudent(id: string, input: ConvertConsultationInput): Promise<ConsultationSummary> {
    const consultation = requireEntity(await this.dependencies.consultations.findById(id), "Consultation"); rejectArchived(consultation, "Consultation");
    if (consultation.studentId && consultation.enrollmentId) return { consultation, studentId: consultation.studentId, enrollmentId: consultation.enrollmentId, welcomeQueued: Boolean(await this.dependencies.outbox.findByIdempotencyKey(`welcome:${input.idempotencyKey}`)) };
    if (consultation.status !== "accepted") throw new ConflictError("Only approved consultations can be converted");
    if (await this.dependencies.students.findByEmail(input.student.emailNormalized)) throw new ConflictError("A student with this email already exists");
    this.dependencies.unitOfWork.begin();
    try {
      const student = await this.dependencies.students.create({ ...input.student, consultationId: id });
      const openingCredits = input.enrollment.initialClassCredits;
      const enrollment = await this.dependencies.enrollments.create({ ...input.enrollment, studentId: student.studentId, sourceConsultationId: id, initialClassCredits: 0 });
      if (openingCredits > 0) await this.dependencies.balanceLedger.append({ enrollmentId: enrollment.enrollmentId, studentId: student.studentId, deltaClasses: openingCredits, eventKind: "purchase", sourceType: "consultation", sourceId: id, effectiveAt: nowIso(), reason: "Opening class-credit balance", reversalOfEventId: null, requestId: input.idempotencyKey });
      const updated = await this.dependencies.consultations.update(id, { expectedVersion: consultation.version, changes: { studentId: student.studentId, enrollmentId: enrollment.enrollmentId } });
      await this.dependencies.outbox.append({ eventType: "student.welcome", entityType: "student", entityId: student.studentId, payloadVersion: 1, payloadMinimal: { consultationId: id, studentId: student.studentId, enrollmentId: enrollment.enrollmentId }, availableAt: nowIso(), idempotencyKey: `welcome:${input.idempotencyKey}` });
      this.dependencies.unitOfWork.commit(); return { consultation: updated, studentId: student.studentId, enrollmentId: enrollment.enrollmentId, welcomeQueued: true };
    } catch (error) { this.dependencies.unitOfWork.rollback(); throw error; }
  }

  /** Assigns an active Teacher to consultation follow-up. */
  async assignTeacher(id: string, teacherId: string, expectedVersion: number): Promise<Consultation> { const consultation = requireEntity(await this.dependencies.consultations.findById(id), "Consultation"); rejectArchived(consultation, "Consultation"); const teacher = requireEntity(await this.dependencies.teachers.findById(teacherId), "Teacher"); rejectArchived(teacher, "Teacher"); if (teacher.status !== "active") throw new ConflictError("Teacher is not active"); return this.dependencies.consultations.update(id, { expectedVersion, changes: { assignedTeacherId: teacherId } }); }
  /** Queues a welcome event idempotently; it never sends email or Discord messages. */
  async sendWelcome(id: string, key: string): Promise<void> { const consultation = requireEntity(await this.dependencies.consultations.findById(id), "Consultation"); if (!consultation.studentId || !consultation.enrollmentId) throw new ConflictError("Consultation has not been converted"); await this.dependencies.outbox.append({ eventType: "student.welcome", entityType: "student", entityId: consultation.studentId, payloadVersion: 1, payloadMinimal: { consultationId: id, studentId: consultation.studentId, enrollmentId: consultation.enrollmentId }, availableAt: nowIso(), idempotencyKey: `welcome:${key}` }); }
}
