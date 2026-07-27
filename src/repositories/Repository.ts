/** Bounded repository query controls independent from a storage provider. */
export interface RepositoryQuery {
  limit?: number;
  cursor?: string;
}

/** Common persistence contract for an archivable domain entity. */
export interface Repository<TEntity, TCreate, TUpdate> {
  /** Finds one entity by its immutable primary key. */
  findById(id: string): Promise<TEntity | null>;
  /** Returns a bounded collection of entities. */
  findAll(query?: RepositoryQuery): Promise<readonly TEntity[]>;
  /** Creates an entity while leaving identity and audit fields to infrastructure. */
  create(input: TCreate): Promise<TEntity>;
  /** Updates an entity under the repository's concurrency policy. */
  update(id: string, input: TUpdate): Promise<TEntity>;
  /** Soft-archives an entity for ordinary lifecycle removal. */
  archive(id: string): Promise<TEntity>;
  /**
   * Permanently deletes an entity for controlled retention or migration tooling.
   * Application services must prefer archive, correction, or ledger reversal.
   */
  delete(id: string): Promise<void>;
}

/** New entity input with server-owned identity and audit fields excluded. */
export type CreateEntityInput<TEntity, TId extends keyof TEntity> = Omit<
  TEntity,
  TId | "createdAt" | "createdBy" | "updatedAt" | "updatedBy" | "version" | "archivedAt"
>;

/** Mutable entity fields supplied to a repository with an expected version. */
export interface UpdateEntityInput<TEntity> {
  expectedVersion: number;
  changes: Partial<Omit<TEntity, "createdAt" | "createdBy" | "version">>;
}
