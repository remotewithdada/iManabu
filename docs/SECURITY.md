# Security and Access Control

## Principles

Use least privilege, deny by default, server-side enforcement, minimal collection, secure defaults, explicit auditability, and defense in depth. A portal menu or hidden field is never a security boundary. Google Sheets must never be shared with students as a substitute for application authorization.

## Roles

### Guest

Unauthenticated public visitor. Can view public marketing content and submit a rate-limited consultation. Cannot query consultation status, enumerate accounts, access portal data, or receive private file/session references.

### Student

Authenticated active learner. Can view own profile, enrollments, ledger-derived remaining classes, attendance, progress, eligible sessions/join access, published materials, and matching announcements. Can edit allowlisted preferences and report errors. Cannot view another student, teacher-only notes, raw integrations, roles, schema, or official records by changing IDs.

### Teacher

Authenticated active teacher. Can manage assigned/authorized consultations, students, courses, lessons, sessions, attendance, progress, materials, and announcements. Can complete/correct teaching workflows with audit reasons. Cannot grant administrator access, read secrets, change protected security/schema settings, or operate outside assigned scope unless policy explicitly permits it.

### Administrator

Authenticated, strongly protected operator. Can manage role/account lifecycle, school-wide scope, policies, corrections, exports, integrations, and operational recovery. Administrator actions are still validated and audited; the role is not permission to bypass integrity. Use the role sparingly and require stronger authentication.

## Permission matrix

| Capability | Guest | Student | Teacher | Administrator |
| --- | :---: | :---: | :---: | :---: |
| View public site | Yes | Yes | Yes | Yes |
| Submit consultation | Yes | Yes | Yes | Yes |
| View own student data | No | Yes | If authorized | Yes |
| View other students | No | No | Assigned scope | Yes |
| Join eligible session | No | Own enrollment | Teacher access | Yes |
| Record attendance/progress | No | No | Assigned scope | Yes |
| Manage lessons/sessions | No | No | Assigned scope | Yes |
| Publish materials/announcements | No | No | Assigned scope | Yes |
| Adjust class balance | No | No | Policy-limited + reason | Yes + reason |
| Manage roles/security/integrations | No | No | No | Yes |
| Export sensitive data | No | No | Explicit limited scope | Explicit governed scope |

Resource ownership and active lifecycle are checked in addition to role. A disabled teacher account loses access even if an old token contains a teacher claim.

## Authentication strategy

Select the provider before portal implementation through a proof of concept. Requirements:

- Hosted/secure credential handling; the application never stores plaintext passwords.
- Email verification, account recovery, token revocation, short-lived sessions/tokens, and secure logout.
- Server-verifiable issuer, audience, signature, expiry, and subject.
- Stable provider subject mapped to platform Account Links; email alone is not an immutable identity.
- MFA support, required for administrators and recommended for teachers.
- Protection against login CSRF/session fixation/replay according to chosen OAuth/session flow.
- Compatible verification in Apps Script or a trusted server facade.

Google Identity/Firebase Authentication are candidates because of the ecosystem, but selection must compare Cloudflare/Astro hosting, Apps Script token verification, cookie/session security, recovery, cost, and operational ownership. Do not build custom password authentication in Sheets.

## Authorization

Every endpoint declares permitted roles and then checks the referenced resource: student ownership, teacher assignment/course/session scope, active enrollment, publication state, and time-limited join policy. Reject caller-supplied actor/role fields. Responses use DTO allowlists so sensitive columns cannot leak through generic serialization.

## Data protection

- Collect only data required for school operation; define purposes and retention periods before launch.
- Separate public collaboration from the restricted operational workbook.
- Restrict Drive/Sheet access to named operators/service ownership; review access regularly.
- Keep secrets in deployment/secret properties and rotate after exposure or staff changes.
- Use HTTPS and secure, HttpOnly, SameSite cookies if cookie sessions are chosen.
- Do not log tokens, contact payloads, meeting links, full notes, or file contents.
- Protect backups and exports at least as strongly as production; expire them deliberately.
- Define handling for minors/guardians and applicable Japan/Philippines privacy obligations with qualified advice.

## Application protections

- Validate type, length, enum, relationship, transition, and unknown fields server-side.
- Sanitize or avoid rich HTML; encode untrusted content in UI.
- Restrict outbound material URLs/providers to prevent unsafe schemes and open redirects.
- Apply CSRF protection for credentialed cookie mutations and a deliberate CORS policy.
- Rate-limit consultation, authentication, invitations, exports, and message actions.
- Use idempotency keys, locks, expected versions, and ledger reversals for integrity.
- Prevent spreadsheet formula injection by prefixing/escaping imported values beginning with formula triggers before sheet writes/CSV exports.
- Pin/update dependencies and review security advisories.

## Audit and incident response

Audit login/security changes, consultation conversion, account/role changes, session completion/correction, attendance correction, balance event/reversal, publication, export, and integration administration. Store actor, request ID, action, entity, time, reason, and safe before/after summary.

Before launch, assign incident ownership and document: detect/triage; revoke sessions/tokens; rotate secrets; restrict compromised workbook/integration; preserve logs; assess affected people/data; notify as legally/contractually required; restore/reconcile; and record corrective actions. Test restore and account-offboarding procedures.

## Security launch checklist

- Threat model and data-flow review completed.
- Provider/session proof of concept passes role and revocation tests.
- Student horizontal-access tests prove ID changes cannot cross accounts.
- Teacher assignment scope and admin MFA tested.
- Sheet/Drive permissions, secrets, backups, retention, and export controls reviewed.
- Abuse controls, validation, safe errors, audit/outbox monitoring, and incident runbook active.
- External integrations have least privilege, consent, unlink/offboarding, and failure paths.

