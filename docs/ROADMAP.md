# Product Roadmap

The phases are sequential capability gates, not promises of calendar dates. A phase is complete only when its acceptance criteria are documented, tested, and supportable.

## Phase 1 — Marketing Website (Completed)

Responsive public website presenting iManabu's value, courses, teacher, schedule, proof, pricing, FAQ, contact options, and conversion paths.

## Phase 2 — Consultation System (Completed)

Free consultation form with conditional contact details, validation, submission feedback, spam honeypot, and dispatch to Google Apps Script/Google Sheets.

Operational follow-up remains manual, which is appropriate until the portal workflow is implemented.

## Phase 3 — Portal Foundation (Current)

Define the product vision, architecture, domain model, Sheets schema, APIs, workflows, lesson lifecycle, portal information architecture, security model, UI conventions, integrations, and implementation sequence.

Exit criteria:

- Documents agree on terminology, IDs, relationships, roles, and statuses.
- Authentication and authorization approach is selected through a short proof of concept.
- Data ownership, retention, backups, environments, and migration are decided.
- Existing marketing and consultation behavior still builds and works.

## Phase 4 — Teacher Portal

Deliver authentication and the smallest operational teacher slice: consultations, students, courses/enrollments, lessons, class sessions, attendance, and balance adjustments. Add materials, announcements, progress, planner, and reports after the core records are reliable.

Exit criteria include role-enforced access, auditability, idempotent completion, tested failure recovery, and teacher acceptance of the daily workflow.

## Phase 5 — Student Portal

Deliver a mobile-first student dashboard, upcoming class access, remaining classes, attendance, progress, materials, announcements, profile, and settings. Student queries must be server-scoped to the authenticated student.

## Phase 6 — Learning Materials

Add structured vocabulary, kanji, grammar, documents, links, lesson associations, visibility controls, and completion views. Define file storage separately from metadata stored in Sheets.

## Phase 7 — Discord Integration

Add safe server/channel links and invitations, then a minimal bot only after identity linking, consent, permissions, and operational ownership are defined. Attendance import remains optional and must use corroborating evidence.

## Phase 8 — Automation

Add event/outbox processing for enrollment onboarding, reminders, session completion, balance notifications, absence follow-up, and data-quality alerts. Include retries, idempotency keys, logs, and a human review queue.

## Phase 9 — Reporting

Provide teacher and administrator reporting for attendance, utilization, balances, enrollment, learning progress, and automation health. Reports are read models derived from source records, not parallel editable truth.

## Phase 10 — Future Mobile App

Evaluate a mobile app only after the responsive portal, API contracts, authentication, notification preferences, and observed usage justify it. Reuse the same domain APIs; do not create a second business-logic implementation.

## Cross-phase quality gates

Every phase must preserve existing features, define migrations and rollback, enforce roles on the server, meet WCAG 2.2 AA where practical, avoid committed secrets, log important mutations, test mobile and desktop behavior, and update `CHANGELOG.md` plus affected contracts.

