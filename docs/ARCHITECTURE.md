# Platform Architecture

## Context

```text
Prospect ──> Public Astro Website ──> Consultation Form
                                          │
                                          v
Student/Teacher ──> Portal UI ──> Auth + Apps Script API ──> Google Sheets
                           │                │                      │
                           │                └──> Automation/Logs   │
                           └──> Discord join links <── Integration ┘
```

The public website and consultation path already exist. Portal, authentication, expanded API, automation, and Discord integration are planned boundaries, not implementations in this milestone.

## Public website

Astro statically renders the current marketing experience for speed, resilience, accessibility, and SEO. It owns public content and navigation, not private student data. It may link to a separately protected portal route or hostname later. Marketing deployment must remain independent enough that a portal incident does not remove public school information.

## Consultation form

The browser collects prospective-student details and posts form-encoded data to the existing Apps Script web app. Current `no-cors` behavior confirms only that the browser dispatched the request; it cannot prove that Sheets accepted the record. The future endpoint should return a verifiable response through a compatible CORS/server-proxy design, assign a consultation ID, normalize fields, detect likely duplicates/spam, and record processing status.

Consultations are leads, not students. Teacher review explicitly converts an accepted consultation into a Student plus Enrollment, retaining a trace back to the source consultation.

## Authentication and portal boundary

Authentication proves identity; authorization decides what that identity may do. Before portal implementation, select an identity provider and session approach that supports secure account recovery, email verification, role claims, server-side checks, logout/revocation, and the hosting model.

The portal UI must call a protected service. Hiding a route or menu item is not authorization. Apps Script (or a server facade in front of it) validates the session/identity and applies role plus resource ownership on every operation.

Recommended route namespaces once implemented:

```text
/portal/             shared sign-in/entry
/portal/student/*    student experience
/portal/teacher/*    teacher operations
/portal/admin/*      restricted administration, only when needed
```

Do not create these routes until authentication and a real vertical slice are ready.

## Google Apps Script API

Apps Script is an application service, not a collection of spreadsheet helper calls. Its layers should be conceptually separated:

1. Transport: parse requests and produce a consistent response envelope.
2. Authentication: verify the caller and load active role assignments.
3. Authorization: check action and resource scope.
4. Validation: reject invalid types, statuses, references, and transitions.
5. Domain services: perform consultation conversion, scheduling, attendance, completion, and publishing rules.
6. Repositories: map domain records to named Sheets columns.
7. Infrastructure: locks, cache, outbox, logging, configuration, and error handling.

All mutations receive a request/idempotency ID. Multi-sheet operations use a script lock, validate first, write related rows, and append an audit/outbox record. Because Sheets is not transactional, repair tooling and reconciliation reports are required for partial failures.

## Google Sheets database

One controlled workbook is the initial operational database. Each row has a stable primary key and timestamps; relationships use keys, never row numbers or names. Header names are contractual. Apps Script owns writes from portals. Teachers may be allowed carefully defined direct-sheet maintenance during transition, but direct edits bypass validation and must be minimized.

The logical schema is defined in `DATABASE.md`. Sensitive operational data uses a separate restricted workbook or restricted access from public/marketing collaboration where practical. Backups and schema versions are mandatory.

## Student Portal

The Student Portal receives a student-safe projection: the signed-in student's profile, enrollments, balance summary, eligible sessions, attendance, progress, published materials, and published announcements. It never downloads all students and filters in the browser. Join links are returned only when the student is enrolled and the time/visibility policy permits them.

## Teacher Portal

The Teacher Portal works through commands and task-focused queries. It can see assigned operational data; administrators can see school-wide data. High-value commands include converting a consultation, scheduling a session, recording attendance, completing a session, adjusting a balance, publishing material, and publishing an announcement.

## Future Discord integration

Discord is an integration channel, not the system of record. The platform stores Discord identity linkage and invitation/status metadata only with consent. Session participation signals may propose attendance, but a teacher confirms or corrects official attendance. Discord failures must not prevent teachers from completing a class or students from viewing portal records.

## Data and event flow

```text
Command -> authenticate -> authorize -> validate -> lock -> write source records
        -> append audit/outbox event -> respond -> process integrations -> mark outcome
```

Examples of domain events: `consultation.accepted`, `student.created`, `enrollment.activated`, `session.scheduled`, `attendance.recorded`, `session.completed`, `balance.adjusted`, `material.published`, and `announcement.published`.

## Trust boundaries

- Public browser input is untrusted.
- A signed-in browser is still untrusted; permissions are checked server-side.
- Apps Script secrets and spreadsheet identifiers remain server configuration.
- Google Sheets holds private educational records and receives least-privilege access.
- Discord, email, and future services are external processors; share the minimum data.
- Logs must help diagnose actions without copying sensitive payloads.

## Resilience and observability

- Use stable request IDs across API responses, audit rows, and integration attempts.
- Record structured errors with safe public messages and detailed restricted context.
- Track outbox state (`pending`, `processing`, `succeeded`, `failed`) and retry count.
- Reconcile enrollment balances against ledger-style attendance/adjustment events.
- Back up the workbook on a schedule and test restoration.
- Provide an admin health view before extensive automation.

## Migration seam

Portal components depend on TypeScript domain types and service interfaces, not sheet row arrays. Apps Script repositories encapsulate Sheets. A Firebase migration can dual-write or backfill stable IDs, compare record counts/checksums, switch repository reads by feature flag, and retire Sheets only after reconciliation and rollback windows pass.

