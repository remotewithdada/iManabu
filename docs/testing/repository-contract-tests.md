# Repository Contract Tests

## Purpose

Repository contract tests define storage-independent behavior that every iManabu adapter must preserve. They verify the repository interfaces—not Map internals, Google Sheets rows, or service business rules. The current runner validates the in-memory implementation; TASK-004B can register Google Sheets factories against the same builders and contract functions.

## Commands

```bash
npm run typecheck
npm test
npm run test:watch
npm run build
```

`npm run typecheck` runs strict project diagnostics through `astro check`. `npm test` runs deterministic Node-based Vitest tests; no browser or external service is involved.

## Structure

```text
tests/
├── repositories/
│   ├── contracts/
│   │   ├── builders.ts
│   │   ├── entityRepositoryContract.ts
│   │   ├── repositoryTestContext.ts
│   │   └── index.ts
│   └── memory/
│       ├── memoryRepositories.test.ts
│       ├── memoryUnitOfWork.test.ts
│       └── seed.test.ts
└── services/
    └── memoryWorkflows.test.ts
```

`RepositoryTestContextFactory` returns a completely new environment for each test. `registerEntityRepositoryContract()` contains the reusable create/read/list, update, optimistic-concurrency, cloning, archive, missing-record, and immutable-ID behaviors. Adapter runners supply only repositories and valid builders. Relationship, append-only, and adapter collision cases remain explicit because their interfaces differ.

## Registering another adapter

1. Implement every repository interface without changing service code.
2. Create a factory returning `RepositoryTestContext`; every call must create isolated storage or an isolated fixture namespace.
3. Register each audited repository with `registerEntityRepositoryContract()` and the shared builders.
4. Run the declared relationship-query, Balance Ledger, Outbox, and Unit of Work expectations against that context.
5. Run `memoryWorkflows.test.ts`-equivalent service regressions using a backend composed from the new adapters.
6. Never point contract tests at production data. Google Sheets tests must use a dedicated fixture workbook and cleanup/namespace policy.

## Repository versus service behavior

Repositories own ID uniqueness, defensive cloning/serialization boundaries, optimistic versions, archive write protection, declared queries, append-only ledger storage, outbox idempotency, and transaction restoration. Services own lifecycle transitions, attendance eligibility, credit policy, monotonic progress, consultation conversion, audience authorization, and domain-event orchestration.

Repository tests must not move school rules into adapters. Service regression tests cover present/absent/excused/late charging, session completion, retries, and rollback.

## Defined and intentionally undefined behavior

- Missing `findById` returns `null`; missing mutations raise `NotFoundError`.
- Stale versions, archived writes, duplicate relationships, and invalid transaction state raise `ConflictError`.
- Attendance uniqueness is `(sessionId, enrollmentId)`, matching the repository/database contract.
- Enrollment does not enforce unique `(studentId, courseId)` because historical/re-enrollment records are allowed.
- Balance Ledger has no update/delete contract and preserves insertion order within an enrollment query.
- `OutboxRepository.findAll()` was added because processing/reconciliation could not otherwise retrieve pending records through the interface. Event mutation and delivery transitions remain undefined and unimplemented.
- Outbox append is idempotent by `idempotencyKey`; it returns the existing event on retry.
- Course remains seed relationship context because no `CourseRepository` interface currently exists.
- Material access history and Audit repositories remain outside scope.
- `MemoryUnitOfWork` rejects nested transactions and commit/rollback without an active transaction using `ConflictError`.

