import { ConflictError, NotFoundError, ValidationError } from "../../errors";
import type { IdGenerator } from "../../utils";
import type { Repository, RepositoryQuery, UpdateEntityInput } from "../Repository";

/** Repository state participant used by the in-memory Unit of Work. */
export interface MemoryStoreParticipant {
  snapshot(): unknown;
  restore(snapshot: unknown): void;
}

/** Construction controls for deterministic in-memory repositories. */
export interface MemoryRepositoryOptions {
  idGenerator?: IdGenerator;
  now?: () => string;
  actorId?: string;
}

const clone = <T>(value: T): T => structuredClone(value);
const CROCKFORD = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
const encodeBase32 = (value: number, length: number): string => {
  let remaining = Math.max(0, Math.floor(value));
  let encoded = "";
  while (remaining > 0) {
    encoded = `${CROCKFORD[remaining % 32]}${encoded}`;
    remaining = Math.floor(remaining / 32);
  }
  return encoded.padStart(length, "0").slice(-length);
};

/** Local ULID-shaped ID generator with no shared or external state. */
export class MemoryIdGenerator implements IdGenerator {
  private sequence = 0;

  generate(prefix: string): string {
    this.sequence += 1;
    const time = encodeBase32(Date.now(), 10);
    const entropy = encodeBase32(this.sequence, 16);
    return `${prefix}_${time}${entropy}`;
  }
}

/** Shared Map-backed implementation for audited, archivable repositories. */
export abstract class MemoryRepository<TEntity extends object, TCreate, TUpdate extends UpdateEntityInput<TEntity>>
  implements Repository<TEntity, TCreate, TUpdate>, MemoryStoreParticipant {
  protected records = new Map<string, TEntity>();
  protected readonly now: () => string;
  protected readonly actorId: string;
  protected readonly idGenerator: IdGenerator;

  protected constructor(
    private readonly idKey: keyof TEntity,
    private readonly idPrefix: string,
    seed: readonly TEntity[] = [],
    options: MemoryRepositoryOptions = {},
  ) {
    this.now = options.now ?? (() => new Date().toISOString());
    this.actorId = options.actorId ?? "memory";
    this.idGenerator = options.idGenerator ?? new MemoryIdGenerator();
    for (const entity of seed) this.seed(entity);
  }

  async findById(id: string): Promise<TEntity | null> {
    const entity = this.records.get(id);
    return entity ? clone(entity) : null;
  }

  async findAll(query: RepositoryQuery = {}): Promise<readonly TEntity[]> {
    const offset = query.cursor ? Number.parseInt(query.cursor, 10) : 0;
    const start = Number.isFinite(offset) && offset >= 0 ? offset : 0;
    const limit = query.limit === undefined ? this.records.size : Math.max(0, query.limit);
    return [...this.records.values()].slice(start, start + limit).map(clone);
  }

  async create(input: TCreate): Promise<TEntity> {
    let id = this.idGenerator.generate(this.idPrefix);
    for (let attempt = 0; this.records.has(id) && attempt < 5; attempt += 1) {
      id = this.idGenerator.generate(this.idPrefix);
    }
    if (this.records.has(id)) throw new ConflictError(`Could not generate a unique ${this.idPrefix} ID`);

    const timestamp = this.now();
    const entity = {
      ...(input as object),
      [this.idKey]: id,
      createdAt: timestamp,
      createdBy: this.actorId,
      updatedAt: timestamp,
      updatedBy: this.actorId,
      version: 1,
      archivedAt: null,
    } as TEntity;
    this.records.set(id, clone(entity));
    return clone(entity);
  }

  async update(id: string, input: TUpdate): Promise<TEntity> {
    const current = this.requireRecord(id);
    this.rejectArchived(current);
    const version = this.readVersion(current);
    if (version !== input.expectedVersion) throw new ConflictError(`Expected version ${input.expectedVersion}, found ${version}`);

    const changes = input.changes as Record<string, unknown>;
    const immutableKeys = [String(this.idKey), "createdAt", "createdBy", "version", "archivedAt"];
    if (immutableKeys.some((key) => Object.hasOwn(changes, key))) {
      throw new ValidationError("Identity, creation, version, and archive fields are repository-owned");
    }

    const updated = {
      ...current,
      ...changes,
      updatedAt: this.now(),
      updatedBy: this.actorId,
      version: version + 1,
    } as TEntity;
    this.records.set(id, clone(updated));
    return clone(updated);
  }

  async archive(id: string): Promise<TEntity> {
    const current = this.requireRecord(id);
    if (this.readArchivedAt(current)) return clone(current);
    const updated = {
      ...current,
      archivedAt: this.now(),
      updatedAt: this.now(),
      updatedBy: this.actorId,
      version: this.readVersion(current) + 1,
    } as TEntity;
    this.records.set(id, clone(updated));
    return clone(updated);
  }

  async delete(id: string): Promise<void> {
    if (!this.records.delete(id)) throw new NotFoundError(`${this.idPrefix} record not found`);
  }

  snapshot(): unknown {
    return clone([...this.records.entries()]);
  }

  restore(snapshot: unknown): void {
    if (!Array.isArray(snapshot)) throw new ValidationError("Invalid repository snapshot");
    this.records = new Map(snapshot as [string, TEntity][]);
  }

  protected seed(entity: TEntity): void {
    const id = String(entity[this.idKey]);
    if (!id) throw new ValidationError(`Seed is missing ${String(this.idKey)}`);
    if (this.records.has(id)) throw new ConflictError(`Duplicate seed ID: ${id}`);
    this.records.set(id, clone(entity));
  }

  protected values(): TEntity[] {
    return [...this.records.values()].map(clone);
  }

  protected requireRecord(id: string): TEntity {
    const entity = this.records.get(id);
    if (!entity) throw new NotFoundError(`${this.idPrefix} record not found`);
    return clone(entity);
  }

  private readVersion(entity: TEntity): number {
    const version = (entity as Record<string, unknown>).version;
    if (typeof version !== "number") throw new ValidationError("Entity has no numeric version");
    return version;
  }

  private readArchivedAt(entity: TEntity): unknown {
    return (entity as Record<string, unknown>).archivedAt;
  }

  private rejectArchived(entity: TEntity): void {
    if (this.readArchivedAt(entity)) throw new ConflictError("Archived records are read-only");
  }
}
