# 12 — Demo Scenarios and Test Cases

## 1. Scenario: New buyer enquiry to site visit

1. Open Leads.
2. Create a buyer lead with a fictional name and contact.
3. Set budget, preferred location and property type.
4. Assign an agent.
5. Add one or more interested properties.
6. Move the lead to Qualified.
7. Schedule a site visit.
8. Open the calendar and confirm the visit appears.
9. Open the lead and verify the activity timeline.

**Expected:** the lead, property interest, assigned agent and visit are connected.

## 2. Scenario: Site visit to closed deal

1. Open the scheduled visit.
2. Mark it Completed.
3. Add customer feedback.
4. Open the associated lead.
5. Create a deal from the lead.
6. Move the deal through Property Shortlisted, Negotiation and Booking Initiated.
7. Mark it Closed Won.
8. Create a booking.

**Expected:** the deal is linked to the customer and property; the booking references the deal.

## 3. Scenario: Developer inventory to booking

1. Open Projects.
2. Select a project.
3. Open a building and floor.
4. Select an Available unit.
5. Inspect unit configuration, area and price.
6. Place a demo hold or create a booking.
7. Confirm unit status updates.
8. Open the booking and verify customer and unit references.

**Expected:** unit status and booking records remain consistent.

## 4. Scenario: Payment collection tracking

1. Open a booking.
2. Review the installment schedule.
3. Mark one installment as partially received.
4. Mark another as received in demo mode.
5. Open Payments.
6. Confirm totals and outstanding values update.
7. Open the financial report.

**Expected:** received and outstanding values reconcile. The UI does not claim that money was transferred.

## 5. Scenario: Broker referral and commission

1. Open Brokers & Partners.
2. Select a broker.
3. Open referred leads.
4. Follow a referred deal to Closed Won.
5. Inspect the associated commission.
6. Mark the illustrative commission as approved or paid in demo mode.

**Expected:** referral attribution and commission recipient are traceable.

## 6. Scenario: Role-based demo

1. Switch to Sales Agent.
2. Verify only the relevant navigation and actions appear.
3. Open an unassigned or restricted record.
4. Verify the restricted state is clear.
5. Switch to Finance Manager.
6. Verify finance pages become available.

**Expected:** the UI demonstrates role differences without claiming client-side checks are production security.

## 7. Functional test checklist

### Navigation
- [ ] Sidebar opens and collapses.
- [ ] Active item is correct.
- [ ] Breadcrumbs navigate correctly.
- [ ] Browser back/forward works.
- [ ] Deep route refresh works.
- [ ] Unknown route shows not-found page.

### Leads
- [ ] Create lead.
- [ ] Edit lead.
- [ ] Search by name and phone.
- [ ] Filter by status and source.
- [ ] Assign agent.
- [ ] Add note.
- [ ] Schedule follow-up.
- [ ] Convert to contact/deal.

### Properties
- [ ] Create property.
- [ ] Edit property.
- [ ] Grid/table view switch.
- [ ] Filter by type, city and status.
- [ ] Open property detail.
- [ ] Related leads are visible.
- [ ] Status update is reflected in list.

### Deals
- [ ] Create deal.
- [ ] Move stage.
- [ ] Search and filter.
- [ ] Close lost with reason.
- [ ] Close won and create booking.

### Finance
- [ ] Booking links to deal.
- [ ] Payment links to booking.
- [ ] Installment totals reconcile.
- [ ] Partial payment updates outstanding.
- [ ] Refund behavior is represented consistently.

### General
- [ ] Empty state appears when no records match.
- [ ] Validation errors are readable.
- [ ] Destructive actions require confirmation.
- [ ] Toast messages are specific.
- [ ] Mobile layout has no horizontal page overflow.
- [ ] All buttons have real actions.

## 8. Final presentation checklist

Before showing the demo:
- Reset to a clean, coherent seed dataset.
- Ensure dashboard figures match reports.
- Ensure the upcoming calendar has realistic events.
- Ensure property images load.
- Ensure no form is left with placeholder text.
- Ensure no console errors.
- Ensure the role selector is understandable.
- Ensure all major workflows can be completed without developer tools.
