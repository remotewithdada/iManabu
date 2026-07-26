# Portal UI Guidelines

## Relationship to the public site

Portal UI should feel recognizably iManabu: warm, clear, calm, accessible, and mobile-intentional. Reuse the established color, typography, spacing, and button language in `PROJECT.md`/`src/styles/global.css` where appropriate, but do not couple portal data components to homepage section CSS. Define portal tokens and primitives when implementation begins; this milestone changes no styles.

## Cards

Use cards to group one actionable concept (next session, enrollment balance, announcement), not as a wrapper around every section. A card has a clear title, optional metadata, one primary action, subordinate actions, and sufficient contrast. Whole-card click targets require an obvious accessible link/action.

## Buttons

- Primary: one dominant action per region, Learning Blue, specific verb label.
- Secondary: bordered/neutral supporting action.
- Tertiary/link: low-emphasis navigation or reveal.
- Destructive: reserved for meaningful irreversible/high-impact action and requires consequence confirmation.
- Disabled controls explain prerequisite where useful; loading controls retain width and announce state.

Do not use color alone, icon-only controls without names, or ambiguous labels such as “Submit” when “Complete session” is clearer.

## Forms

Labels remain visible above/alongside fields. Required/optional meaning is explicit. Helper text precedes predictable errors; validation appears near the field and in a focusable summary for long forms. Preserve safe input after recoverable failure. Confirm high-impact changes with exact consequence and require reasons for attendance corrections, balance adjustments, cancellations, and role/lifecycle changes.

Use native controls where possible, appropriate autocomplete/input modes, and server validation regardless of client validation.

## Spacing and layout

Use a small documented spacing scale (recommended base 4px: 4, 8, 12, 16, 24, 32, 48, 64). Content max-width and gutters stay consistent. Dense teacher tables can be compact but not cramped; student pages favor larger touch spacing. Visual grouping must also be expressed semantically.

## Typography

Use the existing multilingual system stack. Body text is at least 16px in student views; compact operational text remains readable. Maintain logical heading order, comfortable line length, tabular numerals for balances/times where helpful, and no all-caps paragraphs. Dates/times and status terminology are formatted consistently.

## Tables and data lists

Use semantic tables for genuinely tabular desktop data with caption/accessible name, sortable headers that announce direction, and visible row actions. At narrow widths, choose horizontal scrolling with cues or a deliberate labeled-card transformation; never squeeze columns into unreadability. Filters are reflected in the URL when useful and include a clear reset.

## Responsive behavior

Design at content breakpoints, with priority on common phones, tablets, and teacher desktops. Primary tasks remain reachable without hover. Touch targets should be approximately 44×44 CSS pixels. Navigation changes form intentionally (for example, compact top bar plus drawer/bottom destinations) and preserves focus, scroll locking, escape handling, and current-page state.

## Loading states

Show loading only after navigation/request begins, preserve layout, disable duplicate mutations, and announce long operations. Skeletons mirror real content and respect reduced motion. Mutation buttons show a progress verb such as “Completing…” while idempotency protects against retries.

## Empty states

State what is empty, why when known, and the permitted next action. Distinguish new account/no data, filters with no matches, unavailable integration, and permission-limited data. Do not use fake placeholder records.

## Success states

Confirm the specific completed outcome near the action and update the source view. For high-impact workflows, summarize related effects (for example, “Session completed; 4 attendance records finalized; 3 class credits deducted; 1 exception needs review”). Toasts alone are insufficient for information that must persist.

## Error states

Use plain language: what failed, whether data was saved, what the user can do, and a request ID for support. Field errors do not erase values. Permission errors do not reveal resource existence. Conflicts show newer data and allow review/reapply; they do not silently overwrite.

## Status presentation

Use one vocabulary across pages and documents. Status badges combine label, color, and where necessary icon. Avoid treating green/red as the only distinction. Define mappings centrally when code exists.

## Accessibility baseline

Target WCAG 2.2 AA: semantic landmarks, keyboard operation, visible focus, correct names/descriptions, contrast, 200% zoom/reflow, reduced motion, meaningful DOM order, live-region restraint, and tested screen-reader announcements for async forms/dialogs. Charts always have text/table equivalents.

