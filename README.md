# Real Estate CRM — Commercial SaaS Portfolio Application

A modern Real Estate CRM web application built with React, Vite, Tailwind CSS, React Router DOM, Recharts, React Hook Form, Lucide React, and Framer Motion, backed by an interconnected Indian real estate dataset persisted in `localStorage` (plus an optional lightweight Express + Mongoose API layer in `server/`).

## Quick Start (Frontend)

```bash
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

## Build & Lint

```bash
npm run lint
npm run build
```

## Optional Backend (`server/`)

```bash
cd server
npm install
npm start
```

Configure `.env` from `.env.example` to connect `MONGODB_URI`.

## Implemented Modules

- **Workspace:** Dashboard (Hero Banner, 5 live KPI cards, Featured Properties, Sales Pipeline bars, Upcoming Schedule, Recent Activities, Business Growth Banner), My Workspace, Calendar (Month/Week/Day views).
- **Sales & Relationships:** Leads (list, create/edit, scoring, CSV import/export, detail page, lead-to-contact/deal conversion), Contacts & Detail, Companies, Deals & Detail, Interactive Drag-and-Drop Sales Pipeline Kanban, Activities & Follow-ups.
- **Property Operations:** Properties (Grid/Table views, multi-image detail page, availability updates), Projects & Interactive Unit Inventory Explorer, Property Owners, Site Visits, Documents.
- **Business Network:** Brokers & Channel Partners, Agents & Teams.
- **Financial Management:** Bookings (auto-reserves property & generates tranches), Payments (mark paid/partial in demo mode), Invoices (preview & download), Commissions (illustrative rate payouts).
- **Management:** Reports & Analytics (Recharts visualizations + CSV export), User Management, Interactive Roles & Permissions Matrix (RBAC demo switcher), Workspace Settings & Reset Demo Data.

## Intentionally Simulated Demo Boundaries

- Authentication, role switching, payment recording ("Mark Received"), document verification labels, and CSV/lead imports operate locally against browser `localStorage` and do not process real funds or statutory tax filings.
