# Platform Vision

## The destination

iManabu is not simply a language-school website. It is becoming a focused School Management Platform: one connected system for acquiring students, operating classes, supporting learning, and understanding outcomes.

The platform should feel personal at school scale. It must preserve the flexibility of a small teaching practice while removing the repeated copying, searching, reminding, and reconciliation that consumes teaching time.

## Mission

Reduce repetitive teacher administration through automation while giving students a modern learning experience.

## Student experience

A student should always know what happens next. After a consultation and enrollment, the student receives one secure account that answers practical questions without contacting the teacher: the next class, how to join it, remaining classes, attendance history, current progress, and available materials.

Learning information should be encouraging rather than punitive. Completed vocabulary, kanji, grammar, and lessons show momentum. Repeating a lesson is valid practice: it creates another attendance and balance event but does not erase or inflate the original completion.

The experience must work well on a phone, use clear language, remain accessible, and disclose only the signed-in student's information.

## Teacher experience

The teacher should operate the school from a single reliable workspace. A consultation can become a student and enrollment without retyping the same details. A lesson plan can produce a scheduled class session. During or after the session, the teacher records attendance once, completes the session once, and lets the system update related student views and automation queues.

The portal supports professional judgment; it does not replace it. Teachers decide what to teach, how a student is progressing, and when an exception is appropriate. The platform provides consistent records, warnings, context, and reversible administrative actions.

## Future scalability

The first backend deliberately uses Google Sheets and Apps Script because they fit the current team and operating scale. Scalability means preserving stable IDs, explicit relationships, service contracts, audit fields, and role boundaries from the beginning. Those choices allow:

- More teachers and courses without copying spreadsheets per teacher.
- Firebase or another transactional database without changing domain language.
- Web, Discord, email, calendar, and a future mobile app to share the same service contracts.
- Aggregated reporting derived from operational records rather than maintained by hand.
- New student types, guardians, locations, time zones, and payment models without repurposing unrelated columns.

## Automation philosophy

Automation is event-driven, observable, idempotent, and human-supervised.

- One authoritative action emits one event; downstream work derives from it.
- Retrying an event must not double-deduct a class or send duplicate invitations.
- Every important automated mutation records who or what initiated it and when.
- Failures enter a visible retry/review queue; they do not disappear silently.
- High-impact actions such as balance adjustments, account disabling, and bulk messages require confirmation and an audit reason.
- Derived values are calculated from source records when practical, not edited in multiple places.
- Students receive useful, timely communication without unnecessary surveillance or notification overload.

## Product principles

1. Class Sessions are the operational center of teaching activity.
2. Privacy and least privilege are requirements, not later polish.
3. Stable data contracts matter more than a specific storage product.
4. Teachers need fast exception handling as well as a happy path.
5. Student-facing data must be understandable and trustworthy.
6. Automation should save time while remaining explainable and recoverable.

