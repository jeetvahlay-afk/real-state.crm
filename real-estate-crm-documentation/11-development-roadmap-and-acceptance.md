# 11 — Development Roadmap and Acceptance

## 1. Delivery strategy

Build the product in vertical slices. Establish the visual system and shared components first, then complete a small number of workflows end-to-end before expanding module coverage.

## Phase 0 — Project foundation
- Repository and Vite setup
- TypeScript strict mode
- Tailwind and design tokens
- Router and application shell
- Sidebar and top bar
- Shared typography and controls
- Error and not-found pages

**Exit criteria:** the app shell is responsive and all design tokens are centralized.

## Phase 1 — Reference-quality core
- Dashboard
- Leads list/detail/form
- Properties list/detail/form
- Shared table, filter and form patterns
- Mock repository and seed data

**Exit criteria:** create/edit/search/filter workflows work and data changes appear consistently.

## Phase 2 — Sales workflow
- Contacts
- Activities and follow-ups
- Site visits and calendar
- Deals and pipeline
- Lead conversion

**Exit criteria:** a lead can be qualified, matched to a property, scheduled for a visit and moved through a deal.

## Phase 3 — Developer inventory
- Projects
- Buildings
- Floors
- Units
- Inventory explorer
- Booking creation

**Exit criteria:** a project can be inspected down to an individual unit and its status is consistent.

## Phase 4 — Finance and business network
- Payments
- Installments
- Invoices/receipts
- Commissions
- Brokers and partners
- Agents and teams

**Exit criteria:** a booking has a coherent payment schedule and illustrative commission records.

## Phase 5 — Marketing, documents and reports
- Campaigns
- Lead sources
- Documents
- Reports and exports
- Notifications

**Exit criteria:** report totals reconcile with mock records and document interactions work.

## Phase 6 — Administration and polish
- Roles and permissions
- Settings
- Workflow automation demo
- Responsive QA
- Accessibility
- Performance
- End-to-end tests

**Exit criteria:** acceptance checklist passes and no visible dead controls remain.

## 2. Priority classification

### P0 — Must have
- Navigation and shell
- Dashboard
- Leads
- Properties
- Contacts
- Deals
- Site visits
- Projects and units
- Bookings
- Payments
- Realistic connected mock data
- Responsive layout

### P1 — Should have
- Brokers
- Teams
- Commissions
- Documents
- Campaigns
- Reports
- Notifications
- Role switching

### P2 — Could have
- Advanced automation builder
- Map integration
- Maintenance requests
- Lease management
- External messaging integrations
- Advanced custom fields

## 3. Definition of done for a page

- Correct route and breadcrumb.
- Clear title and primary action.
- Uses design-system tokens.
- Has realistic data.
- Search/filter/sort work where shown.
- Create/edit actions work where shown.
- Empty, loading and error states exist.
- Responsive behavior is intentional.
- Keyboard focus and labels are present.
- No broken images or console errors.
- No dead buttons or fake links.
- No contradictory figures.

## 4. Global acceptance checklist

### Visual
- [ ] Consistent navy/ivory/teal palette.
- [ ] Consistent typography and spacing.
- [ ] No excessive gradients or shadows.
- [ ] Tables are dense but readable.
- [ ] Property imagery is high quality and relevant.
- [ ] Cards are used selectively.
- [ ] No generic AI-template visual patterns.

### Functional
- [ ] All navigation routes work.
- [ ] Global search returns relevant entities.
- [ ] Filters and sorting work.
- [ ] Pagination works.
- [ ] Create/edit forms validate.
- [ ] Delete/archive actions confirm.
- [ ] Related records navigate correctly.
- [ ] Pipeline stage changes persist.
- [ ] Calendar actions work.
- [ ] Dashboard and reports derive from records.
- [ ] CSV export works where offered.
- [ ] Role switch changes demo access presentation.

### Technical
- [ ] TypeScript check passes.
- [ ] Lint passes.
- [ ] Production build passes.
- [ ] No uncaught console errors.
- [ ] No broken assets.
- [ ] No exposed secrets.
- [ ] No invalid relationships in seed data.
- [ ] Deep routes work after refresh.

## 5. Visual review process

Review at:
- 1440px desktop
- 1280px laptop
- 768px tablet
- 390px mobile

For each page inspect:
- Alignment
- Content density
- Text wrapping
- Overflow
- Image crop
- Table readability
- Empty states
- Dialog dimensions
- Keyboard focus

Fix actual layout issues rather than hiding them with arbitrary margins or one-off overrides.
