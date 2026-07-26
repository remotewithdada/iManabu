# Google Sheets Data Strategy

## Why Google Sheets

Google Sheets matches iManabu's current scale, budget, and operating familiarity. Teachers can inspect records without database tooling, Apps Script integrates naturally, and schema changes can be piloted quickly. It is a pragmatic first database—not a claim that spreadsheets provide relational transactions, robust access control, or unlimited scale.

## Advantages

- Low operating cost and little infrastructure maintenance.
- Familiar manual review and correction for a small team.
- Strong connection to Apps Script, Drive, and Google Workspace automation.
- Easy exports, backups, formulas, and ad hoc operational analysis.
- Fast iteration while the school's real workflows are still being learned.

## Limitations and controls

| Limitation | Control |
| --- | --- |
| No foreign-key enforcement | Apps Script validates references and scheduled integrity checks report orphans |
| No multi-table transactions | Script locks, validate-before-write, idempotency keys, audit/outbox, reconciliation |
| Row/index fragility | Stable IDs and named headers; never store row numbers as references |
| Concurrent edits | Apps Script is the normal write path; protect schema/header ranges |
| Coarse sharing permissions | Restricted workbook/service ownership; portal users never receive sheet access |
| Query and scale limits | Indexed in-memory maps, bounded queries, cached read models, migration thresholds |
| Accidental edits/deletes | Protected ranges, backups, archive status, audit log; avoid destructive deletion |
| Weak schema typing | Header registry, parsers, validation, schema version, tests with fixture workbooks |

## Data relationships

Relationships use immutable IDs such as `stu_...`, never display names. A student can have many enrollments; an enrollment joins one student to one course; a lesson belongs to a course; a class session instantiates a lesson at a scheduled time with a teacher; attendance joins an enrollment/student to a session; progress records curriculum completion; materials can attach to courses or lessons.

Apps Script builds maps by primary key for joins and rejects missing/inactive references. Reports should be derived on demand or written to separate read-only report sheets, not back into source columns.

## Apps Script interaction

- Read headers once and map column names to positions.
- Parse Sheets strings into typed domain values at the repository boundary.
- Validate required values, enums, timestamps, and foreign keys before writing.
- Generate IDs and ISO timestamps server-side.
- Batch reads/writes and avoid cell-by-cell loops.
- Use `LockService` for conflicting mutations and `PropertiesService` for configuration, not source code.
- Return only approved DTO fields for the caller's role.
- Record actor, request ID, timestamp, and reason for sensitive changes.

## Environments and operations

Use separate development/staging and production workbooks with the same schema. Store environment-specific workbook IDs, authentication settings, and integration secrets in deployment properties. Never test migrations against production first.

Maintain a `schema_version` setting, a data dictionary, protected header rows, validation dropdowns for human-edited enums, frozen headers, and UTC ISO-8601 timestamps. Take automated versioned backups to a restricted Drive folder and define retention plus restore ownership.

## Migration strategy to Firebase

Migration should be triggered by measured needs: material concurrency conflicts, slow bounded queries, growing automation volume, richer security/query needs, or operational risk—not fashion.

1. Freeze and document canonical types, IDs, enums, and relationships.
2. Create Firebase collections/documents that retain the same IDs.
3. Export and validate Sheets data; quarantine invalid/orphaned rows.
4. Backfill Firebase with migration version and source timestamps.
5. Compare counts, key sets, relationships, balances, and sampled records.
6. Introduce repository interfaces and a feature-flagged Firebase implementation.
7. Dual-write idempotently for a limited observation window, with mismatch alerts.
8. Switch reads by domain area, monitor, and retain a rollback path.
9. Make Sheets read-only/archive only after sign-off and retention requirements are met.

File binaries should not be migrated as spreadsheet cells. Store files in Drive or object storage and migrate metadata/permissions separately.

