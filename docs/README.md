# iManabu Platform Documentation

## Project overview

iManabu is evolving from a conversion-focused language-school website into a school management platform. The current public website explains the school, courses, teacher, schedule, pricing, testimonials, FAQ, contact options, and free consultation process. The planned platform adds authenticated teacher and student experiences without replacing or weakening the public site.

This directory is the source of truth for the portal foundation. `PROJECT.md` remains the source of truth for the public website and brand; these documents define the platform domain, data, security boundaries, workflows, and delivery sequence.

## Mission

Reduce repetitive teacher administration through reliable automation while giving students a clear, modern learning experience. Humans make educational decisions; software records, connects, reminds, and reports.

## Technology stack

| Layer | Current / planned technology | Responsibility |
| --- | --- | --- |
| Web application | Astro 7, TypeScript, HTML, CSS | Public website now; portal routes and UI later |
| Public hosting | Cloudflare Pages | Static deployment, preview deployments, HTTPS |
| Operational API | Google Apps Script | Validated commands and queries; never a raw sheet proxy |
| Initial database | Google Sheets | Small-school operational records and teacher-managed data |
| Authentication | To be selected before portal UI work | Identity, sessions, role claims, account recovery |
| Integrations | Discord and email, later calendar/LINE | Invitations, class access, notifications, automation |
| Source control | Git and GitHub | Change history, review, deployments |

## Current folder structure

```text
iManabu/
├── docs/                    # Platform architecture and product documentation
├── public/                  # Static images and favicons
├── src/
│   ├── components/          # Shared Astro UI and homepage sections
│   ├── data/                # Current course and business content
│   ├── layouts/             # Shared document layouts
│   ├── pages/               # Astro file-based routes (currently the homepage)
│   └── styles/              # Global public-site design system and responsive CSS
├── astro.config.mjs
├── package.json
├── PROJECT.md               # Public website product specification
└── README.md                # Original repository quick start
```

Portal implementation should add `src/types/`, `src/lib/`, `src/services/`, and `src/utils/` only when the first real modules require them. Empty directories and placeholder portal files are intentionally excluded from this milestone.

## Current website features

- Responsive one-page navigation and accessible mobile menu.
- Hero, about, benefits, courses, teacher, schedule, testimonials, pricing, FAQ, consultation, and contact sections.
- Japanese group, Japanese private, and English private course data shared across course and pricing views.
- SEO metadata and structured organization data.
- Contact links for email, Facebook/Messenger, and LINE.
- Free consultation form with conditional contact fields, browser validation, honeypot protection, submission states, and dispatch to Google Apps Script.

## Future portal

The Teacher Portal will manage consultations, students, enrollments, lesson definitions, class sessions, attendance, progress, materials, announcements, and reporting. The Student Portal will show a student's class access, balance, attendance, completed learning, materials, announcements, and account settings. Portal pages are specified in `TEACHER_PORTAL.md` and `STUDENT_PORTAL.md`; neither is implemented in this phase.

## Backend

Google Apps Script is the first application service layer. It owns request validation, authorization, ID generation, relationship checks, transactional-style updates, audit metadata, and safe projections returned to a caller. Google Sheets is storage, not an API. Browser code must not contain sheet IDs, privileged tokens, or direct data access.

The architecture deliberately keeps domain contracts independent from Sheets so a later Firebase migration changes repositories and infrastructure rather than every page.

## Hosting

The current static site targets GitHub and Cloudflare Pages using `npm run build` and the `dist/` output. Before authenticated portals ship, choose an authentication/session design compatible with Astro and the selected hosting mode. If server-side session enforcement is required, add an Astro adapter or a dedicated backend rather than trusting client-only route guards.

## Development workflow

1. Read `PROJECT.md`, this index, `ARCHITECTURE.md`, `DATABASE.md`, and the document for the feature being changed.
2. Create a focused branch and keep schema, API contract, UI, tests, and documentation in the same change.
3. Start development with `astro dev --background`; use `astro dev status`, `astro dev logs`, and `astro dev stop` to manage it.
4. Validate types, build with `npm run build`, and test affected workflows and role boundaries.
5. Review secrets, authorization, accessibility, responsive states, empty/error/loading states, and auditability.
6. Use a preview deployment for meaningful changes, then merge production-ready work.

## Documentation map

- Product direction: `VISION.md`, `ROADMAP.md`, `FUTURE_FEATURES.md`
- System design: `ARCHITECTURE.md`, `DATABASE.md`, `GOOGLE_SHEETS.md`, `APPS_SCRIPT.md`, `SECURITY.md`
- Domain behavior: `WORKFLOWS.md`, `LESSON_SYSTEM.md`
- Experiences: `STUDENT_PORTAL.md`, `TEACHER_PORTAL.md`, `UI_GUIDELINES.md`
- Integrations and history: `DISCORD.md`, `CHANGELOG.md`

