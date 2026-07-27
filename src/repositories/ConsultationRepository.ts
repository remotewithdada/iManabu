import type { Consultation } from "../types";
import type { CreateEntityInput, Repository, UpdateEntityInput } from "./Repository";
/** Persistence boundary for public inquiries and teacher review state. */
export interface ConsultationRepository extends Repository<Consultation, CreateEntityInput<Consultation, "consultationId">, UpdateEntityInput<Consultation>> {
  findByStatus(status: Consultation["status"]): Promise<readonly Consultation[]>;
  findByDeduplicationKey(key: string): Promise<readonly Consultation[]>;
}
