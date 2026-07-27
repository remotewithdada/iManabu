/** Minimal transaction boundary shared by domain services and future adapters. */
export interface UnitOfWork {
  /** Begins a transaction and captures its rollback point. */
  begin(): void;
  /** Commits all work performed since `begin`. */
  commit(): void;
  /** Restores every participating repository to its state at `begin`. */
  rollback(): void;
}
