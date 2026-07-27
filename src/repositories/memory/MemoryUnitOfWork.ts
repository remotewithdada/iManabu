import { ConflictError } from "../../errors";
import type { UnitOfWork } from "../../lib";
import type { MemoryStoreParticipant } from "./MemoryRepository";

/** Snapshot-based transaction coordinator for a fixed set of memory repositories. */
export class MemoryUnitOfWork implements UnitOfWork {
  private snapshots: Map<MemoryStoreParticipant, unknown> | null = null;

  constructor(private readonly participants: readonly MemoryStoreParticipant[]) {}

  begin(): void {
    if (this.snapshots) throw new ConflictError("A memory transaction is already active");
    this.snapshots = new Map(this.participants.map((participant) => [participant, participant.snapshot()]));
  }

  commit(): void {
    if (!this.snapshots) throw new ConflictError("No memory transaction is active");
    this.snapshots = null;
  }

  rollback(): void {
    if (!this.snapshots) throw new ConflictError("No memory transaction is active");
    for (const [participant, snapshot] of this.snapshots) participant.restore(snapshot);
    this.snapshots = null;
  }
}
