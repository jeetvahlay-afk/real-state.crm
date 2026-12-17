# 13 — AI Coding IDE Implementation Brief

Use this file as the master implementation instruction. Read the other documentation files before coding. Treat them as binding product requirements.

## Mission

Build the Real Estate CRM described in this documentation as a polished, functional, responsive SaaS demo. The product must look like a real commercial application and must not resemble a generic AI-generated admin dashboard.

## Mandatory source-of-truth documents

Read and follow:
1. `01-product-vision-and-scope.md`
2. `02-information-architecture.md`
3. `03-design-system.md`
4. `04-ux-and-interaction-specification.md`
5. `05-modules-and-functional-requirements.md`
6. `06-data-model-and-mock-data.md`
7. `07-technical-architecture.md`
8. `08-roles-permissions-and-security.md`
9. `09-content-and-visual-assets.md`
10. `10-analytics-and-reporting.md`
11. `11-development-roadmap-and-acceptance.md`
12. `12-demo-scenarios-and-test-cases.md`

## Non-negotiable design rules

- Use the specified navy, warm ivory and muted teal design system.
- Use Inter for interface text and Manrope for selected display headings.
- Use restrained borders and subtle elevation.
- Avoid excessive gradients, glowing effects, oversized rounded cards and decorative blobs.
- Do not use emoji as interface icons.
- Use one consistent outline icon family.
- Do not add fake AI labels, assistant badges or unsupported product claims.
- Do not use Lorem ipsum or generic repeated descriptions.
- Do not create meaningless tags or badges.
- Do not make every screen a grid of identical KPI cards.
- Use realistic architectural imagery with consistent crops.
- Prioritize information hierarchy, alignment and useful density.

## Non-negotiable engineering rules

- Use React, Vite and TypeScript.
- Use feature-based architecture and reusable shared components.
- Keep domain records in a centralized repository/store.
- Use stable IDs and valid entity relationships.
- Derive KPIs and reports from the same underlying records.
- Keep forms validated.
- Make every visible control functional.
- Implement loading, empty, error, success and disabled states where relevant.
- Use responsive layouts rather than shrinking desktop screens.
- Avoid giant monolithic components and duplicated page-specific styles.
- Do not expose secrets or pretend mock operations are real integrations.

## Implementation order

### Step 1 — Inspect before changing
Inspect the existing repository, package configuration, routes, components and assets. Preserve useful existing work. Do not replace the project wholesale without understanding it.

### Step 2 — Establish the foundation
Implement:
- Design tokens
- Typography
- App shell
- Sidebar
- Top bar
- Route structure
- Buttons, inputs, badges, cards, tables, dialogs and toasts

### Step 3 — Build three reference pages
Complete these before expanding:
1. Dashboard
2. Property listing and detail
3. Lead list and detail

Use these pages to validate the visual language and shared patterns.

### Step 4 — Complete core workflows
Implement contacts, activities, site visits, deals and pipeline. Ensure records are connected and state changes persist.

### Step 5 — Complete property developer workflows
Implement projects, buildings, floors, units, inventory and bookings.

### Step 6 — Complete business operations
Implement payments, installments, commissions, brokers, documents and campaigns.

### Step 7 — Complete reports and administration
Implement reports, exports, notifications, role switching and settings.

### Step 8 — Verify and polish
Run typecheck, lint, tests and production build. Test all scenarios in `12-demo-scenarios-and-test-cases.md`. Review desktop, tablet and mobile layouts.

## Content rules

Use fictional Indian demo records and INR currency. Keep names, locations, property values, dates, statuses and IDs consistent. Property descriptions must be varied and specific. Do not use real personal data.

## Interaction rules

Every button, menu item, filter, tab, form, card action and navigation item must work. If a capability is intentionally simulated, label it honestly. Never leave a decorative control that appears interactive but does nothing.

## Final delivery requirements

Provide:
- A working application.
- A clear README with setup instructions.
- `.env.example` if environment variables are used.
- Seed data and a reset-demo-data option.
- A summary of completed modules.
- A list of intentionally simulated features.
- Test/build results.
- Any known limitations.

Do not claim completion if routes are placeholders, buttons are dead, data is disconnected, charts are hardcoded independently of records, or major modules are only visual mockups.
