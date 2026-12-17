# 07 — Technical Architecture

## 1. Architecture overview

Recommended architecture:

```text
React + Vite + TypeScript
        |
        +-- App shell and route guards
        +-- Feature modules
        +-- Shared UI component library
        +-- Domain services and query hooks
        +-- Zustand UI/session state
        +-- TanStack Query for async server state (if API enabled)
        +-- Mock repository / API adapter
                    |
              Express API (optional)
                    |
                 Mongoose
                    |
                 MongoDB
```

The UI must depend on domain service interfaces, not directly on scattered mock arrays. This makes it possible to switch from local mock repositories to an API without rewriting every page.

## 2. Recommended stack

### Frontend
- React
- Vite
- TypeScript
- Tailwind CSS
- React Router
- Zustand
- TanStack Query
- React Hook Form
- Zod
- TanStack Table
- Recharts
- Lucide React
- Framer Motion (restrained use)

### Backend (optional for demo)
- Node.js
- Express
- MongoDB
- Mongoose
- Zod or equivalent request validation

Use compatible, maintained package versions and commit the lockfile.

## 3. Suggested folder structure

```text
real-estate-crm/
├── public/
│   ├── images/
│   ├── properties/
│   └── brand/
├── src/
│   ├── app/
│   │   ├── App.tsx
│   │   ├── router.tsx
│   │   └── providers.tsx
│   ├── components/
│   │   ├── layout/
│   │   ├── ui/
│   │   ├── data-display/
│   │   ├── forms/
│   │   └── overlays/
│   ├── modules/
│   │   ├── dashboard/
│   │   ├── leads/
│   │   ├── contacts/
│   │   ├── properties/
│   │   ├── projects/
│   │   ├── inventory/
│   │   ├── deals/
│   │   ├── site-visits/
│   │   ├── brokers/
│   │   ├── bookings/
│   │   ├── finance/
│   │   ├── documents/
│   │   ├── marketing/
│   │   ├── reports/
│   │   └── settings/
│   ├── services/
│   │   ├── repositories/
│   │   ├── api/
│   │   └── domain/
│   ├── store/
│   ├── hooks/
│   ├── data/
│   │   ├── seeds/
│   │   └── factories/
│   ├── types/
│   ├── utils/
│   ├── constants/
│   └── styles/
├── server/
│   ├── config/
│   ├── models/
│   ├── routes/
│   ├── controllers/
│   ├── middleware/
│   └── services/
├── .env.example
├── package.json
└── README.md
```

## 4. Feature module structure

Each module should own its pages, components, schemas, hooks and tests where practical.

Example:

```text
modules/leads/
├── pages/
│   ├── LeadListPage.tsx
│   ├── LeadDetailPage.tsx
│   └── LeadFormPage.tsx
├── components/
│   ├── LeadTable.tsx
│   ├── LeadFilters.tsx
│   ├── LeadStatusMenu.tsx
│   └── LeadActivityTimeline.tsx
├── hooks/
├── schemas/
├── services/
└── __tests__/
```

Do not create a giant component containing the entire CRM.

## 5. State management

Separate state by responsibility:
- **Domain records:** repository/API layer and query cache.
- **Session and demo role:** session store.
- **UI state:** sidebar, filters, view mode, open dialogs.
- **Form state:** React Hook Form.
- **Derived values:** selectors or pure calculation functions.

Avoid duplicating the same entity in multiple unrelated stores.

## 6. Repository pattern

Define interfaces such as:
- `LeadRepository`
- `PropertyRepository`
- `DealRepository`
- `BookingRepository`
- `PaymentRepository`

Provide a mock implementation first. If an Express API is introduced, provide an API implementation with the same interface.

## 7. Routing

- Use route-level lazy loading for larger feature modules.
- Provide not-found and error boundaries.
- Keep route names stable and readable.
- Ensure deep links work after refresh in the configured deployment.
- Use route metadata for page titles and permission checks.

## 8. Backend API conventions (optional)

Use REST conventions and predictable responses.

Example endpoints:
```text
GET    /api/leads
POST   /api/leads
GET    /api/leads/:id
PATCH  /api/leads/:id
DELETE /api/leads/:id

GET    /api/properties
POST   /api/properties
GET    /api/properties/:id
PATCH  /api/properties/:id

GET    /api/deals
POST   /api/deals
PATCH  /api/deals/:id/stage

GET    /api/bookings
POST   /api/bookings
GET    /api/reports/overview
```

Use pagination, filtering, validation, consistent error responses and server-side authorization if the API is exposed.

## 9. Performance

- Lazy-load large routes.
- Optimize property images and use responsive image sizes.
- Avoid rendering huge tables without pagination or virtualization.
- Memoize expensive derived calculations only when profiling supports it.
- Avoid unnecessary global state updates.
- Use stable keys and normalized records.
- Keep chart datasets appropriately aggregated.

## 10. Quality and tooling

Recommended:
- ESLint
- Prettier
- TypeScript strict mode
- Vitest
- React Testing Library
- Playwright for end-to-end tests

Run lint, typecheck, unit tests and production build before delivery.

## 11. Environment and deployment

Provide `.env.example` with placeholder variable names only. Never commit real secrets. Configure frontend and API base URLs separately. For a frontend-only demo, ensure the deployment host supports SPA route fallback.
