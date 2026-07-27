import { AnnouncementService, AttendanceService, ConsultationService, EnrollmentService, LessonService, MaterialService, ProgressService, StudentService, TeacherService } from "../../services";
import { MemoryUnitOfWork } from "./MemoryUnitOfWork";
import { MemoryAnnouncementRepository, MemoryAttendanceRepository, MemoryBalanceLedgerRepository, MemoryClassSessionRepository, MemoryConsultationRepository, MemoryEnrollmentRepository, MemoryLessonRepository, MemoryMaterialRepository, MemoryOutboxRepository, MemoryProgressRepository, MemoryStudentRepository, MemoryTeacherRepository } from "./repositories";
import { developmentSeed, type DevelopmentSeed } from "./seed";

/** Fully composed, isolated in-memory backend for tests and local workflows. */
export function createMemoryBackend(seed: DevelopmentSeed = developmentSeed) {
  const repositories = {
    students: new MemoryStudentRepository(seed.students),
    teachers: new MemoryTeacherRepository(seed.teachers),
    lessons: new MemoryLessonRepository(seed.lessons),
    sessions: new MemoryClassSessionRepository(seed.sessions),
    attendance: new MemoryAttendanceRepository(seed.attendance),
    enrollments: new MemoryEnrollmentRepository(seed.enrollments),
    progress: new MemoryProgressRepository(),
    materials: new MemoryMaterialRepository(),
    announcements: new MemoryAnnouncementRepository(),
    consultations: new MemoryConsultationRepository(),
    balanceLedger: new MemoryBalanceLedgerRepository(),
    outbox: new MemoryOutboxRepository(),
  };
  const unitOfWork = new MemoryUnitOfWork(Object.values(repositories));
  const services = {
    students: new StudentService(repositories.students),
    teachers: new TeacherService(repositories.teachers),
    attendance: new AttendanceService({ attendance: repositories.attendance, sessions: repositories.sessions, enrollments: repositories.enrollments, balanceLedger: repositories.balanceLedger, outbox: repositories.outbox, unitOfWork }),
    enrollments: new EnrollmentService({ enrollments: repositories.enrollments, balanceLedger: repositories.balanceLedger, outbox: repositories.outbox }),
    progress: new ProgressService({ progress: repositories.progress, outbox: repositories.outbox }),
    lessons: new LessonService({ lessons: repositories.lessons, sessions: repositories.sessions, attendance: repositories.attendance, enrollments: repositories.enrollments, progress: repositories.progress, balanceLedger: repositories.balanceLedger, outbox: repositories.outbox, unitOfWork }),
    materials: new MaterialService({ materials: repositories.materials, lessons: repositories.lessons, outbox: repositories.outbox }),
    announcements: new AnnouncementService({ announcements: repositories.announcements, outbox: repositories.outbox }),
    consultations: new ConsultationService({ consultations: repositories.consultations, students: repositories.students, teachers: repositories.teachers, enrollments: repositories.enrollments, balanceLedger: repositories.balanceLedger, outbox: repositories.outbox, unitOfWork }),
  };
  return { seed, repositories, services, unitOfWork };
}

/** Return type of the composed in-memory backend factory. */
export type MemoryBackend = ReturnType<typeof createMemoryBackend>;
