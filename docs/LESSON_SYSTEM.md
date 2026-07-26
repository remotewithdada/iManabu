# Lesson and Class Session System

## Core philosophy

Everything operational revolves around a Class Session.

```text
Lesson -> Class Session -> Attendance -> Teacher completes session -> Automation
```

A **Course** is an offering. A **Lesson** is reusable curriculum intent. A **Class Session** is the dated, staffed event in which teaching occurs. **Attendance** is each student's participation in that event. **Progress** is a student's learning state and is not interchangeable with attendance.

This separation answers distinct questions:

- Lesson: What is intended to be learned?
- Class Session: When, where, and by whom was it taught?
- Attendance: Who participated, and is it chargeable?
- Progress: What has the student completed or mastered?
- Automation: What updates or communications follow a committed event?

## Lesson lifecycle

1. A teacher creates a lesson in `draft` with course, objective, plan, and optional materials.
2. It is reviewed and `published`, making it available for scheduling and student-safe descriptions where configured.
3. It can be used by many Class Sessions, including review/repeat sessions.
4. It is `archived` when no longer scheduled. Existing session/progress history still references it.

Lesson content changes that would alter historical meaning should create a new version rather than silently rewriting what past students completed.

## Class Session lifecycle

```text
Draft -> Scheduled -> Live -> Completed -> Archived
  │          │          │
  └──────────┴──────────┴──> Cancelled/archived through audited policy
```

### Draft

Planning state. Time, teacher, lesson, capacity, meeting details, or audience may be incomplete. Students cannot see or join it. Drafts have no attendance charge effect.

### Scheduled

Validated and published operational commitment. It has a course, lesson, teacher, valid time range, delivery method, and audience/eligibility rule. Students see it according to enrollment and publish/join-window policy. Scheduling can queue notifications.

### Live

The active teaching window. Join access is available to authorized enrolled students. Attendance can be marked and corrected. Moving to live does not itself deduct class balance.

### Completed

Teacher-confirmed terminal teaching outcome. Completion requires valid attendance decisions for expected participants (or an explicit exception). The completion command is idempotent: it finalizes the session once, creates missing eligible balance events once, updates progress/practice where explicitly selected, and queues downstream events.

A completed session is not freely editable. Corrections use audited commands that update attendance and add reversal/replacement ledger events.

### Archived

Removed from active operational views while retained for history, reporting, and relationship integrity. Archiving is not deletion and does not undo attendance, progress, or balance events.

## Cancellation

Cancellation is a first-class operational outcome even if the initial schema uses cancellation fields plus archive policy. Record who cancelled, when, why, what charge policy applies, and whether a replacement session exists. Do not mark a cancelled class `completed` simply to close it. Before implementation, decide whether to add `cancelled` to the session status enum or treat cancellation as a terminal substate consistently across schema and UI.

## Allowed transitions

| From | To | Minimum conditions |
| --- | --- | --- |
| draft | scheduled | Valid lesson/course/teacher, times, capacity, delivery details |
| scheduled | draft | No attendance/charge events; reason recorded if students were notified |
| scheduled | live | Authorized teacher; start policy met or explicit override |
| live | completed | Attendance decisions resolved; completion command passes |
| scheduled/live | cancelled | Reason and charge/notification policy selected |
| completed/cancelled | archived | Retention policy allows hiding from active views |

Direct transitions such as draft to completed or completed back to live are rejected. Administrative repair uses explicit correction tooling, never a raw status change.

## Attendance and charging

Attendance begins as `expected` when applicable and becomes `present`, `late`, `excused`, `absent`, `no_show`, or `cancelled`. The course/enrollment policy plus teacher-approved exception determines `charge_decision`. A charge creates one Balance Ledger event keyed to the attendance record. Retrying completion cannot create another event.

## Progress and repeated lessons

The first qualifying session may move lesson progress to `completed`. If the student joins the same Lesson in a later Class Session:

- New Attendance is recorded for the new session.
- A new charge can be applied under the enrollment policy.
- The Progress target stays completed/mastered.
- `times_practiced` and `last_practiced_at` may update.
- Reports count the event as repeat/review participation, not a second first completion.

## Completion automation

After source records commit, an outbox event can trigger student dashboard refresh, remaining-class warning, progress notification, material availability, follow-up messages, and reporting updates. Consumers are idempotent and retryable. External integration failure never changes a completed session back to live.

## Invariants

- A session's Course must match its Lesson's Course.
- End time is after start time; timestamps are UTC with a time-zone snapshot.
- One enrollment has at most one official Attendance row per session.
- Attendance Student must match Enrollment Student and an eligible enrollment window.
- One attendance charge produces at most one non-reversed ledger event.
- Completed progress never becomes incomplete solely because a lesson is repeated.
- Archived records remain referentially valid.

