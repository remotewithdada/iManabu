# Future Discord Integration

## Role in the platform

Discord can provide class community, voice/video channel access, announcements, and lightweight participation signals. It is not the source of truth for identity, enrollment, attendance, progress, or remaining classes. Students who cannot or do not use Discord must retain a supported learning path.

No Discord integration is implemented in this milestone.

## Planned student journey

1. The student activates a portal account and reviews Discord data/behavior expectations.
2. With consent, the platform creates a short-lived, limited-use server invitation.
3. The student links a Discord account; the platform stores only required Discord IDs/status metadata.
4. Dashboard shows an authorized Join Class action near an eligible session.
5. The service resolves the session's approved channel/meeting reference at request time rather than publishing permanent unrestricted links.
6. The student can unlink Discord subject to school retention/audit needs.

## Teacher session journey

The teacher schedules a Class Session with a Discord channel strategy, starts the session, and views linked participants. Discord presence can create proposed attendance evidence. The teacher confirms official Attendance and completes the session through the portal. A Discord outage does not block manual attendance or completion.

## Attendance import

Future import may consume voice-state join/leave events and map Discord users to active student account links. It records raw/proposed evidence separately, deduplicates events, handles reconnects, and calculates durations carefully. It must not automatically charge balances without an explicit, tested policy and teacher-visible correction route.

## Bot ideas

- Create/reuse protected session channels and apply minimum role permissions.
- Post start reminders and a portal deep link without private student data.
- Provide `/next-class` and `/materials` commands that redirect to authorized portal views.
- Record join/leave evidence for teacher confirmation.
- Announce published materials or school notices according to preferences.
- Alert teachers to unmapped Discord accounts or automation failures.

## Security and privacy

- Use a dedicated bot application with least-privilege intents and permissions.
- Keep bot token, application secret, guild ID, and signing material in secret storage/deployment properties.
- Verify interaction signatures and prevent replay.
- Do not expose private channels through permanent client-stored URLs.
- Require consent and document retention for Discord identifiers/activity metadata.
- Avoid reading message content; it is unnecessary for planned workflows.
- Rate-limit commands/invitations and log administrative actions without copying private content.
- Define moderation ownership, age/minor policy, account compromise response, and offboarding before launch.

## Failure handling

All Discord work is an outbox consumer with an idempotency key and external result ID. Retry transient rate limits; place persistent failures in a review queue; display a safe fallback joining/contact method. Removing a student disables future portal-issued access and triggers role cleanup while retaining the minimum audit record.

