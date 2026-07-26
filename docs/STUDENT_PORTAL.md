# Student Portal Specification

## Experience principles

The Student Portal is mobile-first, calm, and action-oriented. It answers “What is next?”, “How do I join?”, “How many classes remain?”, and “What have I learned?” without exposing teacher-only notes or other students. All data is filtered server-side to the authenticated student.

This document specifies planned pages only. No portal routes or placeholder UI are part of Portal Foundation Phase 1.

## Dashboard

The landing page shows the next eligible class with local date/time and a Join action during the approved window; remaining classes by active enrollment; recent attendance/progress; newly published materials; active announcements; and a clear support path. Empty states guide a new or paused student without implying an error.

## Attendance

A chronological, filterable history showing class date, course, lesson, teacher, and official status. Explain status and charging policy in plain language. A student may report a suspected mistake, but cannot edit official attendance. Future detail can show joining duration only when useful and appropriate.

## Remaining Classes

Shows each active enrollment's opening/purchased credits, deductions, adjustments/refunds, and calculated balance. Each entry has date and human-readable reason. It must never show only an unexplained mutable total. Payment actions remain out of scope until a payment system is designed.

## Progress

An encouraging course/curriculum view of not started, in progress, completed, and mastered targets. Lesson completion is distinct from repeat practice. Students see student-safe summaries, dates, and suggested next items—not private teacher assessment notes.

## Vocabulary

Planned structured vocabulary list grouped by course/lesson/topic with meaning, reading/pronunciation, example, and learning state. Later features may add search, favorites, self-practice, audio, and spaced repetition. Catalog/data models must be defined before implementation.

## Kanji

Planned kanji learning view with readings, meanings, examples, level/unit, and progress. It should support approachable small-screen review and never reduce mastery to attendance alone.

## Grammar

Planned grammar reference and practice view grouped by level/lesson, including concise explanation, patterns, examples, related materials, and progress. Rich/supplied content must be sanitized before rendering.

## Learning Materials

Shows only published, unexpired materials targeted to the student, their course, or lesson. Cards identify type, context, publish date, and whether a file opens/downloads. The backend authorizes every file reference; a hidden URL is not access control.

## Announcements

Lists current published announcements for the student's audience with priority, publication date, expiry, and optional acknowledgement. Urgent styles include text/icons, not color alone. Expired notices leave the active view but may remain in history.

## Profile

Shows preferred name, contact information, locale/time zone, learning context, and linked school status. Editable fields are narrowly defined and validated. Legal/guardian data changes may require teacher review. The page provides a route to request account/data corrections.

## Settings

Controls locale, time zone, display preferences, notification channels/frequency, and consent-based integrations such as Discord. Security actions include password/account-provider management through the chosen identity provider, sign out, and future session/device review. Students cannot alter roles, enrollment, balance, or official records.

## Shared behavior

- Loading uses layout-preserving skeletons or concise progress indicators.
- Errors provide a safe explanation, retry, support route, and request ID.
- Empty states distinguish “none yet,” “not enrolled,” and “temporarily unavailable.”
- Dates show the student's zone and clarify school zone when relevant.
- Cached private content is not shared across accounts; logout clears sensitive client state.
- Navigation uses short labels, visible current state, keyboard support, and responsive patterns.

