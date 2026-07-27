import { describe, expect, it } from "vitest";
import { ConflictError, NotFoundError } from "../../../src/errors";
import type { Repository, UpdateEntityInput } from "../../../src/repositories";
import type { RepositoryTestContext, RepositoryTestContextFactory } from "./repositoryTestContext";

interface AuditedRecord { version: number; archivedAt: string | null; }

/** Configuration for the reusable audited/archivable repository contract. */
export interface EntityRepositoryContractOptions<TEntity extends AuditedRecord, TCreate> {
  name: string;
  repository(context: RepositoryTestContext): Repository<TEntity, TCreate, UpdateEntityInput<TEntity>>;
  createInput(): TCreate;
  secondCreateInput?: () => TCreate;
  idOf(entity: TEntity): string;
  updatedChanges: Partial<TEntity>;
  observed(entity: TEntity): unknown;
  mutateReturned(entity: TEntity): void;
  mutateInput(input: TCreate): void;
  observedInput(input: TCreate): unknown;
}

/** Registers storage-neutral CRUD, cloning, version, archive, and missing-record tests. */
export function registerEntityRepositoryContract<TEntity extends AuditedRecord, TCreate>(
  contextFactory: RepositoryTestContextFactory,
  options: EntityRepositoryContractOptions<TEntity, TCreate>,
): void {
  describe(`${options.name} repository contract`, () => {
    it("creates, retrieves, and lists a record by immutable ID", async () => {
      const repository = options.repository(contextFactory());
      const created = await repository.create(options.createInput());
      expect(options.idOf(created)).toBeTruthy();
      expect(await repository.findById(options.idOf(created))).toEqual(created);
      expect((await repository.findAll()).map(options.idOf)).toContain(options.idOf(created));
    });

    it("updates allowed fields and rejects stale versions", async () => {
      const repository = options.repository(contextFactory());
      const created = await repository.create(options.createInput());
      const updated = await repository.update(options.idOf(created), { expectedVersion: created.version, changes: options.updatedChanges });
      expect(updated.version).toBe(created.version + 1);
      expect(options.observed(updated)).not.toEqual(options.observed(created));
      await expect(repository.update(options.idOf(created), { expectedVersion: created.version, changes: options.updatedChanges })).rejects.toBeInstanceOf(ConflictError);
    });

    it("defensively clones create input and returned records", async () => {
      const repository = options.repository(contextFactory());
      const input = options.createInput();
      const expectedInput = structuredClone(options.observedInput(input));
      const created = await repository.create(input);
      options.mutateInput(input);
      expect(options.observed(await repository.findById(options.idOf(created)) as TEntity)).toEqual(expectedInput);
      const retrieved = await repository.findById(options.idOf(created));
      expect(retrieved).not.toBeNull();
      options.mutateReturned(retrieved as TEntity);
      expect(options.observed(await repository.findById(options.idOf(created)) as TEntity)).toEqual(expectedInput);
    });

    it("archives records and protects archived state from updates", async () => {
      const repository = options.repository(contextFactory());
      const created = await repository.create(options.createInput());
      const archived = await repository.archive(options.idOf(created));
      expect(archived.archivedAt).not.toBeNull();
      await expect(repository.update(options.idOf(created), { expectedVersion: archived.version, changes: options.updatedChanges })).rejects.toBeInstanceOf(ConflictError);
      expect(await repository.findById(options.idOf(created))).toEqual(archived);
    });

    it("returns null for missing lookups and raises stable errors for missing mutations", async () => {
      const repository = options.repository(contextFactory());
      expect(await repository.findById("missing")).toBeNull();
      await expect(repository.update("missing", { expectedVersion: 1, changes: options.updatedChanges })).rejects.toBeInstanceOf(NotFoundError);
      await expect(repository.archive("missing")).rejects.toBeInstanceOf(NotFoundError);
      await expect(repository.delete("missing")).rejects.toBeInstanceOf(NotFoundError);
    });

    it("generates a different immutable ID for each creation", async () => {
      const repository = options.repository(contextFactory());
      const first = await repository.create(options.createInput());
      const second = await repository.create(options.secondCreateInput?.() ?? options.createInput());
      expect(options.idOf(second)).not.toBe(options.idOf(first));
    });
  });
}
