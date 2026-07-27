import type { UnitOfWork } from "../../../src/lib";
import type {
  AnnouncementRepository,
  AttendanceRepository,
  BalanceLedgerRepository,
  ClassSessionRepository,
  ConsultationRepository,
  EnrollmentRepository,
  LessonRepository,
  MaterialRepository,
  OutboxRepository,
  ProgressRepository,
  StudentRepository,
  TeacherRepository,
} from "../../../src/repositories";

/** Storage-neutral repository environment supplied fresh to every contract test. */
export interface RepositoryTestContext {
  students: StudentRepository;
  teachers: TeacherRepository;
  lessons: LessonRepository;
  classSessions: ClassSessionRepository;
  attendance: AttendanceRepository;
  enrollments: EnrollmentRepository;
  progress: ProgressRepository;
  materials: MaterialRepository;
  announcements: AnnouncementRepository;
  consultations: ConsultationRepository;
  balanceLedger: BalanceLedgerRepository;
  outbox: OutboxRepository;
  unitOfWork: UnitOfWork;
  reset(): Promise<void> | void;
}

/** Factory contract reused by memory and future storage adapter runners. */
export type RepositoryTestContextFactory = () => RepositoryTestContext;
