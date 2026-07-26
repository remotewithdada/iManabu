# Future Features

This is a discovery backlog, not committed scope. A feature moves into the roadmap only after user need, owner, data/security implications, dependencies, success measure, and operational support are defined.

## Learning and outcomes

- **Homework submission:** assignments, file storage, due dates, teacher feedback, resubmission, retention, and file scanning.
- **Certificates:** eligibility rules, versioned templates, verifiable IDs, revocation, and student sharing consent.
- **AI lesson planning:** teacher-controlled suggestions grounded in approved curriculum; privacy, hallucination review, cost, and provenance controls.
- **Parent Portal:** separate guardian identity/consent, multiple-child links, age transitions, and carefully limited learning/financial visibility.
- **Student analytics:** transparent progress/attendance trends designed to encourage, with explanation and correction paths.

## Commerce

- **Payments / Stripe:** products/prices, Checkout/customer portal, verified webhook idempotency, invoices/refunds, currency/tax/accounting, and a monetary ledger separate from class credits.
- **Subscriptions/packages:** entitlement lots, expirations, pauses, transfers, proration, and charge/refund policy.

Never accept card details into Apps Script or Sheets; use a compliant payment provider-hosted flow.

## Communication and integrations

- **LINE integration:** official account/API, consent and identity linking, templates, delivery status, rate/cost controls, and opt-out.
- **Discord attendance:** proposed evidence from voice state mapped to verified accounts, teacher confirmation, reconnect logic, and retention limits.
- **Email automation:** verified sender/domain, templates, preferences, bounce/suppression handling, provider webhooks, and delivery logs.
- **Push notifications:** web/mobile permission UX, device-token lifecycle, preferences, quiet hours, and no sensitive lock-screen content.
- **Calendar sync:** timezone-safe event IDs, updates/cancellations, duplicate prevention, per-user consent, and Google/Apple/Outlook strategy.

## Reporting and operations

- **Teacher analytics:** session utilization, workload, completion timeliness, and support needs; avoid punitive or context-free ranking.
- **Student analytics:** cohort/individual trends with minimum data and role-safe drill-down.
- **Reporting exports:** explicit purpose, authorization, watermark/audit, bounded fields, and expiry.
- **Automation health:** queue depth, failures, retries, reconciliation findings, and owner alerts.

## Mobile app

A native or cross-platform app should follow demonstrated responsive-web limitations. It requires stable APIs/authentication, notification/privacy policy, store ownership, deep links, offline/conflict behavior, accessibility, release/support capacity, and shared domain contracts.

## Suggested evaluation order

1. Finish reliable sessions, attendance, progress, balances, and role security.
2. Observe teacher/student pain points and instrumentation with consent.
3. Add low-risk, high-frequency automation such as reminders and data-quality alerts.
4. Add payment or communication integrations one at a time with reconciliation.
5. Add analytics only after source-data definitions are trusted.
6. Consider parent/mobile experiences when identity and APIs are mature.

