import type {
  ConsultationRepository,
  CreateEntityInput,
  EnrollmentRepository,
  OutboxRepository,
  StudentRepository,
  TeacherRepository,
} from "../repositories";
import type { Consultation, ConsultationSummary, Enrollment, Student } from "../types";
import { BaseService } from "./BaseService";

/** Inputs required for one idempotent consultation conversion. */
export interface ConvertConsultationInput {
  student: CreateEntityInput<Student, "studentId">;
  enrollment: CreateEntityInput<Enrollment, "enrollmentId">;
  idempotencyKey: string;
}

/** Persistence ports required for consultation review, conversion, and onboarding. */
export interface ConsultationServiceDependencies {
  consultations: ConsultationRepository;
  students: StudentRepository;
  teachers: TeacherRepository;
  enrollments: EnrollmentRepository;
  outbox: OutboxRepository;
}

/** Defines consultation review, assignment, conversion, and onboarding contracts. */
export class ConsultationService extends BaseService {
  /** Creates the contract with all conversion dependencies injected. */
  constructor(private readonly dependencies: ConsultationServiceDependencies) { super(); }

  /**
   * Approves a reviewed consultation for conversion.
   * @param consultationId Consultation to approve.
   * @param approvedByTeacherId Responsible Teacher ID.
   * @param expectedVersion Caller-observed version.
   * @returns Approved Consultation record.
   * @remarks Duplicate/spam/disposition checks occur first; future implementation updates ConsultationRepository and appends `ConsultationApproved` to the outbox.
   */
  approveConsultation(_consultationId: string, _approvedByTeacherId: string, _expectedVersion: number): Promise<Consultation> { return this.pending("ConsultationService.approveConsultation"); }

  /**
   * Rejects a consultation while retaining its operational history.
   * @param consultationId Consultation to reject.
   * @param reason Required disposition reason.
   * @param expectedVersion Caller-observed version.
   * @returns Declined Consultation record.
   * @remarks Rejection never deletes the inquiry or creates a Student; future implementation performs a versioned repository update.
   */
  rejectConsultation(_consultationId: string, _reason: string, _expectedVersion: number): Promise<Consultation> { return this.pending("ConsultationService.rejectConsultation"); }

  /**
   * Converts one approved consultation into linked Student and Enrollment records.
   * @param consultationId Approved Consultation ID.
   * @param input Student/enrollment data and idempotency key.
   * @returns Consultation plus created/linked identifiers and onboarding state.
   * @remarks The command validates duplicates and relationships, creates or links records once, then updates consultation links. Future implementation coordinates consultation, student, enrollment, and outbox repositories under a transaction/repair strategy.
   */
  convertToStudent(_consultationId: string, _input: ConvertConsultationInput): Promise<ConsultationSummary> { return this.pending("ConsultationService.convertToStudent"); }

  /**
   * Assigns a teacher responsible for consultation follow-up.
   * @param consultationId Consultation ID.
   * @param teacherId Active Teacher ID.
   * @param expectedVersion Caller-observed version.
   * @returns Updated Consultation.
   * @remarks Future implementation validates the Teacher repository then updates the Consultation repository.
   */
  assignTeacher(_consultationId: string, _teacherId: string, _expectedVersion: number): Promise<Consultation> { return this.pending("ConsultationService.assignTeacher"); }

  /**
   * Queues a welcome message after successful student conversion.
   * @param consultationId Converted Consultation ID.
   * @param idempotencyKey Unique onboarding delivery key.
   * @returns Completion when the outbox event is committed, not when an external message is delivered.
   * @remarks Future implementation verifies linked Student/Enrollment state and appends a minimal outbox payload; it never contacts an external service directly.
   */
  sendWelcome(_consultationId: string, _idempotencyKey: string): Promise<void> { return this.pending("ConsultationService.sendWelcome"); }
}
