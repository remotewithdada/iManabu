/** Provider-neutral record filter. Concrete providers define supported operators later. */
export type DatabaseFilter = Readonly<Record<string, unknown>>;

/** Optional provider-neutral lookup controls. */
export interface DatabaseQuery {
  filter?: DatabaseFilter;
  limit?: number;
  cursor?: string;
}

/** Operations available inside or outside a provider transaction boundary. */
export interface DatabaseOperations {
  find<T>(collection: string, query?: DatabaseQuery): Promise<readonly T[]>;
  insert<T>(collection: string, record: T): Promise<T>;
  update<T>(collection: string, id: string, changes: Partial<T>): Promise<T>;
  delete(collection: string, id: string): Promise<void>;
}

/** Storage abstraction that keeps domain services independent of Google Sheets or Firebase. */
export interface DatabaseProvider extends DatabaseOperations {
  connect(): Promise<void>;
  disconnect(): Promise<void>;
  transaction<T>(operation: (database: DatabaseOperations) => Promise<T>): Promise<T>;
}

