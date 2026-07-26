# Teacher Portal Specification

## Experience principles

The Teacher Portal is a task-focused operations workspace. It prioritizes today's classes, unresolved consultations/attendance, data-quality warnings, and quick access to student context. Server-side authorization limits teachers to assigned scope; administrator capability is separate from merely hiding controls.

This document specifies planned pages only. No portal routes or placeholder UI are part of this milestone.

## Dashboard

Shows today's/next sessions, students requiring attention, incomplete attendance, pending consultations, low class balances, scheduled announcements, failed automation, and quick actions. Counts link to filtered source lists. Avoid vanity metrics that cannot drive action.

## Lesson Manager

Browse and maintain reusable Lessons by course, level, status, and objective. Create drafts, attach/reorder materials, preview student-safe summaries, publish, duplicate intentionally, and archive. Historical lesson meaning is protected through versioning policy.

## Lesson Planner

A focused creation workflow for objectives, activities, estimated timing, target language/skills, materials, teacher notes, and student summary. It can start from a prior lesson but must create a traceable new draft/version. AI assistance is future-only and always teacher-reviewed.

## Student Management

Search authorized students, view profile and enrollments, contact context, attendance, balance history, progress, and relevant notes. Create/update lifecycle states, enroll in a course, pause/complete enrollment, and request account invitation. High-impact changes require a reason and show consequences before confirmation.

## Attendance

Session-first roster for marking expected, present, late, excused, absent, no-show, or cancelled. Supports keyboard/mobile efficiency, bulk safe defaults, charge-decision warnings, confirmation, and audited corrections. Discord/import signals are proposals, visually distinct from official status.

## Progress

Record student progress by lesson or future vocabulary/kanji/grammar target. Teachers can set status, evidence session, practice count, and student-safe feedback. The page distinguishes first completion from repeat practice and restricts sensitive teacher assessment notes.

## Learning Materials

Create metadata for Drive files or approved links, associate course/lesson, preview exact audience, publish/schedule, expire, and archive. File access and sharing are validated separately. Future selected-student assignments use a junction model.

## Announcements

Draft, preview, schedule, publish, expire, and archive notices for school/role/course/selected audiences. A confirmation shows recipient scope. Delivery-channel outcomes are visible without creating duplicate canonical announcements.

## Consultations

Review normalized form submissions; filter by status/assignee; record contact attempts and decisions; detect/merge duplicates; accept and convert to Student + Enrollment through one idempotent command. Raw inquiries never silently become active accounts.

## Reports

Read-only operational summaries for attendance, session completion, class-credit balances, enrollment, progress, and automation health. Every aggregate links back to source rows/filters and states its date range/time zone. CSV export must respect the same authorization and privacy controls.

## Settings

Teacher profile/defaults, availability, notification preferences, integration status, and permitted course settings. School-wide roles, security policy, schema, secrets, and destructive maintenance are administrator-only.

## Core workflows

### Plan and deliver a lesson

Select/create Lesson -> schedule validated Class Session -> publish -> start/live -> record Attendance -> complete once -> inspect balance/progress/automation results.

### Onboard a student

Review Consultation -> resolve duplicates -> accept -> create/link Student -> create Enrollment/credits -> send identity invite -> optionally send Discord invite -> confirm dashboard readiness.

### Correct a completed class

Open completed Session -> select correction -> state reason -> update Attendance -> create ledger reversal/replacement if needed -> append audit/outbox -> show reconciled outcome. Never reopen by directly editing a status cell.

### Publish content

Create draft -> choose course/lesson/audience -> preview student rendering and file access -> publish/schedule -> monitor delivery -> expire/archive without deleting history.

## Interaction safeguards

- Forms display stale-version conflicts instead of overwriting another teacher's update.
- Destructive/financial/role changes require explicit confirmation and reason.
- Lists use server-side bounded filters and pagination/cursors at scale.
- Bulk actions show selected count, exact scope, and result summary.
- Every failure provides a request ID and preserves entered work when safe.

