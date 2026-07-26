# Google Sheets Database Design

## Design rules

The workbook is a relational model implemented in Sheets. One row is one record. Row numbers, display names, and email addresses are never keys. Apps Script validates every portal write and relationship.

All operational sheets include these columns unless explicitly unnecessary:

| Column | Type | Meaning |
| --- | --- | --- |
| `created_at` | ISO-8601 UTC datetime | Server creation time |
| `created_by` | ID / `system` | Actor that created the record |
| `updated_at` | ISO-8601 UTC datetime | Last server update time |
| `updated_by` | ID / `system` | Actor that last updated the record |
| `version` | integer | Optimistic concurrency counter |
| `archived_at` | ISO datetime / blank | Soft archive time |

Times are stored in UTC and formatted for the viewer's time zone at the UI boundary. Booleans are `TRUE/FALSE`; multi-value JSON is avoided in source sheets. Sensitive free text is minimized. Controlled values use the lowercase snake-case enums documented here.

## ID naming convention

IDs are immutable, URL-safe strings generated server-side: `<prefix>_<ULID>`. ULIDs are sortable and sufficiently unique; clients may send a separate idempotency key but do not choose record IDs.

| Entity | Prefix | Example |
| --- | --- | --- |
| Consultation | `con` | `con_01K0ABC...` |
| Student | `stu` | `stu_01K0ABC...` |
| Teacher | `tch` | `tch_01K0ABC...` |
| Course | `crs` | `crs_01K0ABC...` |
| Lesson | `les` | `les_01K0ABC...` |
| Class Session | `ses` | `ses_01K0ABC...` |
| Enrollment | `enr` | `enr_01K0ABC...` |
| Attendance | `att` | `att_01K0ABC...` |
| Progress | `prg` | `prg_01K0ABC...` |
| Material | `mat` | `mat_01K0ABC...` |
| Announcement | `ann` | `ann_01K0ABC...` |
| Account link | `acl` | `acl_01K0ABC...` |
| Balance event | `bal` | `bal_01K0ABC...` |
| Audit event | `aud` | `aud_01K0ABC...` |
| Outbox event | `evt` | `evt_01K0ABC...` |

IDs are never recycled. Human-friendly course codes (for example `JP-GROUP`) are unique alternate identifiers but can change through an audited operation.

## Relationship overview

```text
Consultation ──converts to──> Student ──< Enrollment >── Course
                                  │             │            │
                                  │             │            └──< Lesson
                                  │             │                    │
Teacher ──< Class Session >───────┼─────────────┘<───────────────────┘
                  │               │
                  └──< Attendance >── Enrollment
                                  │
Student + Course/Lesson ──< Progress
Course/Lesson ──< Learning Material
Audience rules ──< Announcement
Enrollment ──< Balance Ledger
All mutations ──< Audit Log / Outbox
```

## Required domain sheets

### Students

**Purpose:** Canonical learner profile and lifecycle. It does not contain passwords or remaining-class totals.

**Primary key:** `student_id` (`stu_...`).

**Columns:**

- `student_id` — immutable primary key.
- `status` — `invited`, `active`, `paused`, `inactive`, or `archived`.
- `preferred_name`, `legal_name` — display and administrative names.
- `email_normalized`, `phone_e164` — normalized contact values; access restricted.
- `contact_method` — `email`, `facebook`, `messenger`, `line`, or `other`.
- `contact_handle` — minimum required external contact reference.
- `timezone`, `locale` — IANA zone and language preference.
- `date_of_birth` — optional; collect only when operationally necessary.
- `guardian_name`, `guardian_email`, `guardian_phone` — transitional minor contact fields.
- `learning_goals`, `current_level` — concise onboarding context.
- `consultation_id` — nullable source consultation.
- `onboarding_status` — `not_started`, `invited`, `verified`, or `complete`.
- Common audit columns.

**Relationships:** One Student has many Enrollments, Attendance, Progress, account links, and balance events; it may originate from one Consultation.

**Future expansion:** Move guardians to `Guardians` plus `StudentGuardians`; add accessibility preferences and consent records. Avoid turning the student row into a long medical or private-notes record.

### Teachers

**Purpose:** Teacher identity, employment state, scheduling defaults, and public/operational profile.

**Primary key:** `teacher_id` (`tch_...`).

**Columns:**

- `teacher_id`.
- `status` — `invited`, `active`, `inactive`, or `archived`.
- `display_name`, `legal_name`, `email_normalized`, `phone_e164`.
- `timezone`, `locale`.
- `public_bio`, `public_image_url` — optional presentation fields.
- `default_session_minutes`, `availability_notes`.
- `can_manage_all_students` — transitional permission flag; role policy remains authoritative.
- Common audit columns.

**Relationships:** One Teacher leads many Class Sessions and may create/update Lessons, Progress, Materials, Announcements, and consultations. Account Links connect the record to authentication.

**Future expansion:** Teacher-course assignments, availability slots, qualifications, compensation, locations, and substitute-teacher relationships should become separate sheets.

### Courses

**Purpose:** A stable offering/program that students enroll in and lessons belong to. This is distinct from the current marketing display data until a deliberate integration is made.

**Primary key:** `course_id` (`crs_...`).

**Columns:**

- `course_id`.
- `course_code` — unique human-readable code.
- `name`, `description`.
- `language` — e.g. `ja`, `en`.
- `format` — `group` or `private`.
- `delivery_mode` — `online`, `in_person`, or `hybrid`.
- `level_min`, `level_max` — controlled curriculum levels.
- `default_session_minutes`, `default_capacity`.
- `default_charge_policy` — `attended_only`, `attended_or_late_cancel`, or configured future policy.
- `currency`, `list_price_minor` — integer minor units; no formatted price as source data.
- `status` — `draft`, `active`, `inactive`, or `archived`.
- Common audit columns.

**Relationships:** One Course has many Lessons, Enrollments, Class Sessions, Progress records, and Materials.

**Future expansion:** Course versions, localized descriptions, price plans, prerequisites, curriculum units, and location-specific offerings.

### Lessons

**Purpose:** Reusable curriculum definition or lesson plan. A Lesson describes what can be taught; a Class Session records when it is taught.

**Primary key:** `lesson_id` (`les_...`).

**Columns:**

- `lesson_id`, `course_id`.
- `lesson_code` — unique within a course.
- `title`, `summary`, `objectives`.
- `sequence_number` — optional recommended order.
- `level`, `estimated_minutes`.
- `teacher_plan` — restricted plan; keep student summary separate.
- `student_summary` — safe publishable description.
- `status` — `draft`, `published`, or `archived`.
- `published_at`, `published_by`.
- Common audit columns.

**Relationships:** Belongs to one Course; has many Class Sessions, Progress records, and Materials.

**Future expansion:** Versioned lesson content, curriculum units, prerequisites, learning objectives as separate records, translations, quizzes, and co-teaching templates.

### Class Sessions

**Purpose:** Central operational instance of teaching: a lesson scheduled with a teacher, time, participation rules, and completion state.

**Primary key:** `session_id` (`ses_...`).

**Columns:**

- `session_id`, `lesson_id`, `course_id`, `teacher_id`.
- `status` — `draft`, `scheduled`, `live`, `completed`, `archived`; cancellation is represented by `cancelled_at` plus a terminal archived/cancelled policy or a future explicit status migration.
- `starts_at`, `ends_at`, `timezone_snapshot`.
- `capacity`, `delivery_mode`.
- `meeting_provider` — `discord`, `video`, `in_person`, or `other`.
- `meeting_reference` — restricted channel/meeting identifier; do not expose directly without authorization.
- `student_notes` — publishable class summary.
- `teacher_notes` — restricted operational notes.
- `attendance_locked_at`.
- `completed_at`, `completed_by`, `completion_request_id` — enforces idempotent completion.
- `cancelled_at`, `cancelled_by`, `cancellation_reason`.
- Common audit columns.

**Relationships:** Belongs to one Course, Lesson, and lead Teacher; has many Attendance rows and balance events. Eligible students are resolved through active Enrollments (a future `SessionEnrollments` sheet can support exceptions/pre-booking).

**Future expansion:** Recurrence templates, substitute/co-teachers, rooms, explicit bookings/waitlists, recordings, session resources, and separate cancellation status after migration.

### Enrollments

**Purpose:** Time-bound relationship between a Student and Course, including charging policy and purchased/awarded starting credits.

**Primary key:** `enrollment_id` (`enr_...`).

**Columns:**

- `enrollment_id`, `student_id`, `course_id`.
- `status` — `pending`, `active`, `paused`, `completed`, `cancelled`, or `archived`.
- `starts_on`, `ends_on`.
- `initial_class_credits` — integer opening entitlement.
- `charge_policy` — enrollment override or inherited course policy.
- `price_minor`, `currency` — agreed price snapshot where applicable.
- `primary_teacher_id` — nullable advisory assignment.
- `source_consultation_id`.
- `activated_at`, `completed_at`, `cancellation_reason`.
- Common audit columns.

**Relationships:** Joins one Student and Course; has many Attendance and Balance Ledger rows. May link to a source Consultation and primary Teacher.

**Future expansion:** Plans/subscriptions, orders/payments, transfers, enrollment periods, cohort membership, discounts, and multiple teacher assignments. Remaining classes is derived: `initial_class_credits + SUM(BalanceLedger.delta_classes)`.

### Attendance

**Purpose:** One student's official participation outcome for one Class Session, independently auditable from progress.

**Primary key:** `attendance_id` (`att_...`). Unique constraint: `(session_id, enrollment_id)`.

**Columns:**

- `attendance_id`, `session_id`, `enrollment_id`, `student_id` (denormalized and validated for efficient queries).
- `status` — `expected`, `present`, `late`, `excused`, `absent`, `no_show`, or `cancelled`.
- `joined_at`, `left_at`, `minutes_attended` — optional participation details.
- `source` — `teacher`, `discord_proposed`, `import`, or `system`.
- `confirmed_by`, `confirmed_at` — official human/system confirmation.
- `charge_decision` — `charge`, `no_charge`, or `pending`.
- `notes` — concise operational note; no sensitive learning narrative.
- `correction_of_attendance_id` — nullable prior record/version reference.
- Common audit columns.

**Relationships:** Belongs to one Session, Enrollment, and Student. A chargeable finalized attendance creates exactly one Balance Ledger event using `source_type=attendance` and this ID.

**Future expansion:** Participation segments, evidence/provider events in a separate sheet, student dispute workflow, location check-in, and bulk attendance operations.

### Progress

**Purpose:** Student learning state for a curriculum target, separate from attendance and repeat participation.

**Primary key:** `progress_id` (`prg_...`). Unique constraint for the chosen target, normally `(student_id, course_id, target_type, target_id)`.

**Columns:**

- `progress_id`, `student_id`, `course_id`.
- `target_type` — `lesson`, `vocabulary`, `kanji`, `grammar`, or future curriculum type.
- `target_id` — ID from the applicable catalog; for Phase 1, lesson targets use `lesson_id`.
- `status` — `not_started`, `in_progress`, `completed`, or `mastered`.
- `percent_complete` — integer `0..100` where meaningful.
- `first_started_at`, `completed_at`, `mastered_at`.
- `last_practiced_at`, `times_practiced` — repeats update practice without resetting completion.
- `assessed_by`, `assessment_note` — restricted concise note.
- `evidence_session_id` — nullable latest supporting session.
- Common audit columns.

**Relationships:** Belongs to Student and Course; targets Lesson or future curriculum catalogs and may reference an evidence Session.

**Future expansion:** Separate Vocabulary/Kanji/Grammar catalog sheets, skill dimensions, scores/rubrics, history/events rather than overwritten state, spaced repetition, and student self-assessment.

### Learning Materials

**Purpose:** Metadata and visibility for files, links, and resources. File content lives in Drive/object storage, not a cell.

**Primary key:** `material_id` (`mat_...`).

**Columns:**

- `material_id`, `title`, `description`.
- `material_type` — `document`, `worksheet`, `video`, `audio`, `link`, or `other`.
- `storage_provider` — `drive`, `external_url`, or future provider.
- `storage_reference` — restricted file ID/URL validated against an allowlist policy.
- `course_id`, `lesson_id` — nullable scope references.
- `audience_type` — `all_students`, `course`, `lesson`, or `selected`.
- `visibility` — `draft`, `published`, or `archived`.
- `published_at`, `expires_at`.
- `download_allowed`.
- Common audit columns.

**Relationships:** Optionally belongs to Course and Lesson. Selected-student targeting requires a future junction sheet rather than comma-separated IDs.

**Future expansion:** `MaterialAssignments`, versions, localization, file virus scanning, submissions, completion tracking, tags, and granular guardian access.

### Announcements

**Purpose:** Canonical school/course/student notices and their publication window.

**Primary key:** `announcement_id` (`ann_...`).

**Columns:**

- `announcement_id`, `title`, `body_plain` (or sanitized limited markup policy later).
- `priority` — `normal`, `important`, or `urgent`.
- `audience_type` — `all`, `role`, `course`, or `selected`.
- `audience_reference` — nullable role/course reference; selected targeting requires a junction sheet.
- `status` — `draft`, `scheduled`, `published`, or `archived`.
- `publish_at`, `published_at`, `expires_at`.
- `created_by_teacher_id`.
- `requires_acknowledgement`.
- Common audit columns.

**Relationships:** May target Courses/roles; delivery attempts are Outbox events. Acknowledgements require a future `AnnouncementReceipts` sheet.

**Future expansion:** Attachments, translations, acknowledgement receipts, templates, scheduled delivery, channel preferences, and guardian audiences.

### Settings

**Purpose:** Non-secret, typed application configuration and feature policy. Secrets belong in deployment properties/secret storage.

**Primary key:** `setting_key` (namespaced string such as `sessions.join_window_minutes`).

**Columns:**

- `setting_key`.
- `value` — serialized scalar only.
- `value_type` — `string`, `integer`, `boolean`, `date`, or `json` (JSON exceptional and schema-validated).
- `environment` — `development`, `staging`, or `production`.
- `description`.
- `is_public` — whether safe for an unauthenticated client; default `FALSE`.
- `updated_at`, `updated_by`, `version`.

**Relationships:** Referenced by service policy, not by foreign keys.

**Future expansion:** Move feature flags/configuration to dedicated infrastructure, add approval/version history, and support school/location scopes. Never store API keys, sheet IDs intended to be secret, OAuth tokens, or password material here.

## Supporting operational sheets

These sheets are required for the documented workflows even though the milestone's core list focuses on school-domain entities.

### Consultations

**Purpose:** Preserve the public inquiry lifecycle before a person becomes a student.

**Primary key:** `consultation_id` (`con_...`).

**Columns:** `consultation_id`, normalized submitted contact/course/goal/level/schedule fields, `status`, `assigned_teacher_id`, `student_id`, `enrollment_id`, `submitted_at`, `first_contacted_at`, `decision_at`, `disposition_reason`, `source`, `spam_score`, `deduplication_key`, and common audit columns.

**Relationships:** Optionally converts to Student and Enrollment; assigned to Teacher.

**Future expansion:** Campaign attribution, consent versions, contact-attempt child records, lead scoring, deletion/anonymization workflow.

### Account Links

**Purpose:** Map an external authenticated subject to one platform role record without storing credentials.

**Primary key:** `account_link_id` (`acl_...`). Unique constraint: `(provider, provider_subject)`.

**Columns:** `account_link_id`, `provider`, `provider_subject`, `role`, `student_id`, `teacher_id`, `status`, `email_snapshot`, `verified_at`, `last_login_at`, `revoked_at`, and common audit columns.

**Relationships:** Exactly one Student or Teacher target for student/teacher roles; administrators require an explicit governed mapping.

**Future expansion:** Replace with identity-provider custom claims/database mapping, multiple linked identities, guardian accounts, MFA posture.

### Balance Ledger

**Purpose:** Append-only explanation of every class-credit change.

**Primary key:** `balance_event_id` (`bal_...`). Unique constraint: `(source_type, source_id, event_kind)` for idempotency.

**Columns:** `balance_event_id`, `enrollment_id`, `student_id`, `delta_classes` (signed integer), `event_kind` (`purchase`, `attendance_charge`, `refund`, `transfer_in`, `transfer_out`, `manual_adjustment`, `reversal`), `source_type`, `source_id`, `effective_at`, `reason`, `reversal_of_event_id`, `request_id`, `created_at`, `created_by`.

**Relationships:** Belongs to Enrollment/Student; may originate from Attendance, payment, or another ledger event.

**Future expansion:** Monetary ledger remains separate, expiration lots, packages, invoices/payments, transfer policy. Existing events are reversed, never edited/deleted.

### Audit Log

**Purpose:** Append-only record of security-relevant and important business mutations.

**Primary key:** `audit_id` (`aud_...`).

**Columns:** `audit_id`, `request_id`, `actor_type`, `actor_id`, `action`, `entity_type`, `entity_id`, `occurred_at`, `reason`, `before_summary`, `after_summary`, `ip_hash` (only if justified), `result`, `error_code`.

**Relationships:** Polymorphic reference to any entity and request.

**Future expansion:** Export to immutable centralized logging with retention controls. Avoid secrets and full sensitive payloads.

### Outbox

**Purpose:** Reliable queue for notifications, Discord actions, derived updates, and automation retries after source writes commit.

**Primary key:** `event_id` (`evt_...`). Unique `idempotency_key`.

**Columns:** `event_id`, `event_type`, `entity_type`, `entity_id`, `payload_version`, `payload_minimal`, `status`, `available_at`, `attempt_count`, `last_attempt_at`, `last_error_code`, `processed_at`, `idempotency_key`, `created_at`.

**Relationships:** Refers to the source entity; consumers record external delivery IDs without placing secrets in payloads.

**Future expansion:** Replace with managed task/queue infrastructure, dead-letter queue, per-consumer delivery records, metrics and alerting.

## Integrity and indexing strategy

- Maintain a unique-ID index/map per request and reject duplicates.
- Protect headers and primary-key columns from manual edits.
- Validate all foreign keys and active-status requirements in service methods.
- Use script locks for session completion, balance changes, consultation conversion, and schema migrations.
- Use bounded queries (`updated_at` cursor, course, student, date window) rather than returning whole sheets.
- Run scheduled integrity checks for duplicates, orphans, invalid enums/timestamps, session overlaps, attendance/enrollment mismatches, and balance-ledger inconsistencies.
- Never physically delete educational/financial operational records in ordinary UI workflows; archive or reverse them according to retention policy.

## Schema changes

Store `database.schema_version` in Settings. Migrations are numbered, repeat-safe Apps Script functions tested against a copied workbook. A migration backs up production, verifies expected headers/version, applies additive changes first, validates counts/relationships, records its outcome, and provides a documented rollback or forward repair.

