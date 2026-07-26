# Platform Workflows

## Workflow conventions

Every workflow has an owner, an authoritative record, explicit state transitions, and an audit trail. Automated follow-up is driven from committed source records through an outbox so an external-service failure does not undo the core school operation.

## Consultation workflow

```text
Website -> Google Apps Script -> Google Sheets -> Teacher review
        -> Student created -> Enrollment -> Discord invite -> Dashboard access
```

1. A prospect submits the public consultation form.
2. Apps Script validates/normalizes the request, assigns `con_...`, detects spam/likely duplicates, and stores it with `new` status.
3. The teacher reviews, contacts the prospect, adds notes, and sets a disposition such as `contacted`, `qualified`, `accepted`, `declined`, or `closed`.
4. Accepting a consultation runs one idempotent command. It creates or links a Student, creates the selected Enrollment, records the consultation links, and queues onboarding.
5. The identity provider creates/invites an account. The student-to-auth-subject mapping is stored securely.
6. Discord invitation is optional, consent-based, and queued; failure does not cancel enrollment.
7. Dashboard access begins only when the account is verified, student is active, and enrollment policy allows access.

Exceptions: possible duplicates require teacher resolution; rejected validation stays visible to administrators; partial conversion is reconciled by request ID; manual balance changes require a reason.

## Teacher workflow

```text
Plan Lesson -> Schedule Session -> Start Session -> Attendance
            -> Teach -> Complete Session -> Portal updates/automation
```

1. Create or select a reusable Lesson for a Course.
2. Schedule a Class Session with lesson, teacher, start/end, capacity, join information, and target enrollments/course.
3. Resolve conflicts and publish the session; students can see it according to visibility rules.
4. Set the session to `live` at teaching time. Record attendance during or immediately after class.
5. Teach using the plan and linked materials; add teacher-only notes separately from student-visible summaries.
6. Complete the session. The service verifies attendance coverage, writes the completion timestamp, applies each eligible balance event once, and queues portal/notification updates.
7. Correct attendance or completion only through audited correction commands that reverse/recalculate affected ledger events.

## Student workflow

```text
Login -> Dashboard -> Join Class -> Attendance -> Progress -> Materials -> Announcements
```

1. Student signs in and the server resolves the active student identity.
2. Dashboard returns the next eligible session, remaining-class summary, recent progress, materials, and announcements.
3. Near class time the student selects Join Class; the server confirms enrollment and returns an approved Discord/video link.
4. Teacher records official attendance. The student later sees the result and can report a suspected error.
5. Completed learning appears without exposing private teacher notes.
6. Published materials and announcements are filtered by audience, course, and date.

If authentication, data, or joining fails, the page provides a request ID and safe contact path. It must never display another student's cached data.

## Repeat lesson workflow

```text
Student joins completed Lesson again -> New Class Session attendance
-> Eligible balance event deducted once -> Existing progress stays completed
```

Lesson completion and participation are different facts. A repeated lesson uses a new Class Session and Attendance row. If the enrollment charging policy says the attendance is chargeable, a new ledger event reduces the remaining-class balance. The canonical Progress row remains completed; optional fields such as `times_practiced` and `last_practiced_at` may update. Reports can distinguish first completion from review participation.

## Cancellation and no-show workflow

- Cancelling a scheduled session records actor, reason, and timestamp; notifications are queued.
- Attendance uses explicit `cancelled`/`excused`/`no_show` values according to policy.
- Charging is determined by an enrollment/course policy and stored on the balance event; it is not inferred later from a label alone.
- Rescheduling creates or updates a session with an audit trail and preserves notification history.

## Material publishing workflow

Teacher creates metadata and file/link reference as draft, chooses scope (school, course, lesson, or selected students), reviews student visibility, then publishes. The service validates that the target exists and queues a notification. Archiving hides it from new views while retaining historical references.

## Announcement workflow

Teacher drafts content, audience, publish time, and expiry. A preview shows the exact audience. Publishing creates one canonical announcement and optional delivery events per channel. Editing content does not duplicate the announcement; material changes may queue an update notice.

## Correction and recovery

Never delete important operational rows to fix a mistake. Use archive, void, reversal, or corrected versions with actor/reason/timestamp. A reconciliation job reports sessions missing attendance, duplicate idempotency keys, orphaned references, negative/unexpected balances, and failed outbox events for human review.

