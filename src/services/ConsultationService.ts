import type { ConsultationRepository } from "../repositories";
import type { Consultation } from "../types";
import { BaseService } from "./BaseService";
/** Coordinates future consultation review, deduplication, and idempotent conversion. */
export class ConsultationService extends BaseService {
  constructor(private readonly consultations: ConsultationRepository) { super(); }
  getById(_id: string): Promise<Consultation | null> { return this.pending("ConsultationService.getById"); }
  listNew(): Promise<readonly Consultation[]> { return this.pending("ConsultationService.listNew"); }
}
