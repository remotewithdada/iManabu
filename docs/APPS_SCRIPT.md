# Planned Google Apps Script API

## Status and boundary

The existing public consultation submission is the only implemented Apps Script interaction referenced by this repository. The endpoints below are planned contracts, not deployed code.

Apps Script must sit behind a verified identity/session design. If the selected identity provider cannot be securely verified in Apps Script, add a trusted server/API facade rather than accepting client-provided email, student ID, or role as proof.

## Protocol conventions

Use versioned JSON routes where the deployment model supports them, or a single Apps Script `doGet`/`doPost` dispatcher with equivalent `action` names. The examples use conventional paths for clarity.

- Base: `/api/v1`.
- Authenticated requests include a verifiable bearer/session credential.
- Mutations include `X-Idempotency-Key`; sensitive updates include expected `version`.
- Content type is JSON except the legacy consultation form.
- Timestamps are ISO-8601 UTC; IDs follow `DATABASE.md`.
- Lists use bounded `limit` and opaque `cursor`, plus documented filters.
- The server ignores/rejects client actor IDs and server-owned fields.

Success envelope:

```json
{ "ok": true, "data": {}, "requestId": "req_...", "meta": {} }
```

Error envelope:

```json
{
  "ok": false,
  "error": { "code": "VALIDATION_ERROR", "message": "Check the highlighted fields.", "fields": {} },
  "requestId": "req_..."
}
```

Standard codes include `UNAUTHENTICATED`, `FORBIDDEN`, `NOT_FOUND`, `VALIDATION_ERROR`, `CONFLICT`, `RATE_LIMITED`, and `INTERNAL_ERROR`. Public messages contain no sheet name, stack, secret, or another user's identifiers.

## Portal login and session bootstrap

Apps Script should not receive or validate a password itself.

### `POST /auth/exchange` — planned

Exchange a verified identity-provider token through the approved trust design for an application session/claims response. Validate issuer, audience, signature, expiry, nonce/replay policy, account link status, and role. Return minimum identity (`role`, safe profile, expiry), never a password or arbitrary caller-supplied role.

### `GET /me` — planned

Return the authenticated caller's safe profile, active role, permissions/features, locale/time zone, and portal entry route. Students receive their own student ID projection; teachers receive authorized scope. Used for portal bootstrap and must not download the database.

### `POST /auth/logout` — planned

Revoke/clear the application session where applicable. Identity-provider logout is handled according to provider guidance.

## Student data

### `GET /students/me`

**Role:** Student. **Returns:** own safe profile and onboarding state. No teacher-only notes, guardian secrets, or internal flags.

### `PATCH /students/me`

**Role:** Student. **Input:** allowlisted fields such as preferred name, locale, time zone, and notification preferences plus expected version. Sensitive/legal contact changes may create a review request instead of directly mutating records.

### `GET /students/:studentId`

**Role:** Assigned teacher or administrator. **Returns:** task-appropriate student detail and relationships. Authorization is resource-based.

### `GET /students/:studentId/enrollments`

**Role:** Same student (safe view), assigned teacher, or administrator. Returns active/history enrollment projections and ledger-derived remaining classes.

### `POST /students`

**Role:** Teacher/administrator. Prefer consultation conversion for leads. Validates uniqueness/duplicate candidates and queues an account invitation separately.

## Attendance

### `GET /sessions/:sessionId/attendance`

**Role:** Session teacher or administrator. Returns expected roster, official records, charge decision, and clearly separated proposed integration evidence.

### `PUT /sessions/:sessionId/attendance/:enrollmentId`

**Role:** Session teacher or administrator. Upserts one official record using a unique session/enrollment constraint. Validates session/enrollment eligibility and status. Does not create multiple rows on retry.

### `POST /sessions/:sessionId/attendance/bulk`

**Role:** Session teacher or administrator. Validates the entire batch before writing; returns per-item results only if partial operation is an explicit supported mode. Includes idempotency key.

### `POST /attendance/:attendanceId/corrections`

**Role:** Teacher within correction window or administrator. Requires reason and expected version. Adds audit history and any ledger reversal/replacement rather than deleting source events.

### `GET /students/me/attendance`

**Role:** Student. Returns own official attendance with bounded date/course filters and student-safe labels.

## Progress

### `GET /students/me/progress`

**Role:** Student. Returns own student-safe progress grouped/filterable by course and target type.

### `GET /students/:studentId/progress`

**Role:** Assigned teacher or administrator. May include assessment context allowed by policy.

### `PUT /students/:studentId/progress/:targetType/:targetId`

**Role:** Assigned teacher or administrator. Validates target/course relationship and allowed transitions. Repeated practice increments/records practice without resetting completed/mastered status.

## Lesson completion

### `POST /sessions/:sessionId/start`

**Role:** Session teacher or administrator. Transitions scheduled to live under start-time policy or documented override.

### `POST /sessions/:sessionId/complete`

**Role:** Session teacher or administrator. **Input:** expected session version, completion summary, resolved attendance payload/references, optional explicit progress updates, and idempotency key.

The service validates the lifecycle and roster, obtains a lock, applies official attendance, adds eligible ledger events exactly once, updates selected progress/practice, marks completion, appends audit/outbox events, and returns a reconciliation summary. A retry returns the original successful outcome. It never sends external notifications before source writes commit.

### `POST /sessions/:sessionId/cancel`

**Role:** Session teacher or administrator. Requires reason, charging policy decision, and notification decision. Queues external work after committing cancellation.

## Announcements

### `GET /announcements`

**Role:** Authenticated. Returns only published, unexpired announcements matching caller audience. Teacher/admin query modes may request drafts within authorized scope.

### `POST /announcements`

**Role:** Teacher/administrator. Creates a draft after validating content, audience, publish/expiry dates, and allowed scope.

### `PATCH /announcements/:announcementId`

**Role:** Creator within scope or administrator. Uses expected version. Published-content changes are audited.

### `POST /announcements/:announcementId/publish`

**Role:** Teacher/administrator. Revalidates exact audience, commits publication, then queues delivery events idempotently.

### `POST /announcements/:announcementId/archive`

**Role:** Teacher/administrator. Removes from active views without deleting history.

## Materials

### `GET /materials`

**Role:** Authenticated. Students receive only published, unexpired, authorized material metadata. Teachers receive authorized course/lesson drafts through explicit filters.

### `GET /materials/:materialId/access`

**Role:** Authorized student/teacher/admin. Rechecks audience and returns a short-lived or provider-safe access response. Avoid permanent public Drive sharing as authorization.

### `POST /materials`

**Role:** Teacher/administrator. Creates metadata draft after validating provider reference, target relationship, URL scheme/domain policy, and audience.

### `PATCH /materials/:materialId`

**Role:** Creator within scope or administrator. Allowlisted updates with expected version.

### `POST /materials/:materialId/publish` and `/archive`

Commit visibility changes and queue notifications/audit. File deletion is a separate restricted operation, not implied by archive.

## Supporting endpoints needed by workflows

- `POST /consultations` — future verifiable replacement/evolution of legacy public form; rate-limited, spam-controlled, unauthenticated.
- `GET /consultations` and `PATCH /consultations/:id` — teacher review/state updates.
- `POST /consultations/:id/accept` — idempotently create/link Student + Enrollment and queue onboarding.
- `GET/POST/PATCH /courses`, `/lessons`, `/sessions`, `/enrollments` — role-scoped management contracts.
- `GET /students/me/dashboard` and `GET /teachers/me/dashboard` — composed bounded read models, not raw tables.
- `POST /enrollments/:id/balance-adjustments` — restricted, reasoned ledger event; no direct balance edit.
- `GET /health` — minimal non-sensitive deployment health; deeper diagnostics restricted.

## Implementation requirements

- Central route/action registry with method, schema, roles, and handler.
- Reusable auth/authorization middleware and resource checks.
- Schema validation with unknown fields rejected for mutations.
- Repository header maps and typed conversions; no page/UI layer handles row arrays.
- Locking plus idempotency storage for conflicting operations.
- Structured audit/outbox writes and redacted logs.
- Unit tests for validators/domain transitions and integration tests against a fixture workbook.
- Explicit CORS/CSRF design based on session mechanism; never use permissive CORS with credentials.
- Rate limits for login exchange, consultations, invitations, exports, and integrations.

