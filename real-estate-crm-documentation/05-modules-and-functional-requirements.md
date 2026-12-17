# 05 — Modules and Functional Requirements

This file is the functional source of truth for the CRM modules. Every module must use shared components and connected records.

## 1. Dashboard

### Purpose
Show current business performance and the work that needs attention.

### Content
- Total active properties
- Available inventory
- New leads in selected period
- Qualified leads
- Open deals
- Closed deals
- Booked value
- Collected amount
- Revenue trend
- Leads by source
- Pipeline by stage
- Inventory by status
- Upcoming site visits
- Overdue follow-ups
- Recent activity

### Behavior
- Date range updates relevant metrics and charts.
- KPI cards navigate to their corresponding filtered list.
- Charts have meaningful tooltips.
- Upcoming visits open visit records.
- Dashboard metrics are derived from seed data, not arbitrary hardcoded values.

## 2. Leads

### List columns
Lead reference, name, phone, email, interested property/type, budget, source, assigned agent, priority, stage, last contact, next follow-up.

### Lead fields
- Lead ID
- First and last name
- Phone and email
- Lead source and campaign
- Lead type: buyer, seller, tenant, landlord, investor
- Requirement: buy, rent, sell, lease, invest
- Preferred locations
- Property types
- Budget minimum and maximum
- Bedrooms/configuration
- Timeline
- Assigned agent
- Priority
- Status
- Notes
- Created and updated dates

### Stages
New, Contacted, Interested, Qualified, Visit Scheduled, Negotiation, Converted, Lost.

### Actions
Create, edit, assign, add note, log call, schedule follow-up, add property interest, convert to contact/deal, mark lost, archive.

### Detail layout
Header and stage; contact and requirement summary; interested properties; activity timeline; upcoming follow-ups; related visits and deals.

## 3. Contacts and companies

Contact types: buyer, seller, tenant, landlord, investor, owner, partner.

Fields: name, phone, email, address, contact type, preferred locations, budget range, preferred property category, assigned owner, tags only where useful, notes.

Company fields: legal/display name, company type, website, phone, email, address, primary contact and associated deals.

Actions: create, edit, merge duplicate (simulated), view related leads, properties, deals, bookings, documents and activities.

## 4. Properties

### Categories
- Residential: apartment, villa, independent house, penthouse, studio.
- Commercial: office, retail shop, showroom, warehouse, commercial building.
- Land: residential plot, commercial plot, agricultural land, industrial land.

### Listing fields
Property ID, title, category, type, transaction type (sale/rent/lease), description, price, negotiable flag, location, address, coordinates (optional mock), area values, bedrooms, bathrooms, parking, furnishing, floor, total floors, age, amenities, owner, assigned agent, status, listed date, media and documents.

### Statuses
Draft, Active, Under Offer, Reserved, Sold, Rented, Withdrawn, Archived.

### Views
- Grid view for image-led browsing.
- Table view for operational management.
- Map view only if backed by meaningful coordinates or an honest static demo.

### Property detail
Gallery, price and location; specifications; description; owner and agent; availability; interested leads; visits; offers/deals; documents; activity history.

## 5. Property owners

Fields: owner/contact, ownership type, contact details, linked properties, listing agreement dates, preferred communication, notes and documents.

Actions: create owner, link property, view owner's listings, update contact and view transaction history.

## 6. Projects

Fields: project code, name, developer, category, address, city, description, launch date, expected completion, construction stage, total buildings, total units, project amenities, brochure and media.

Project stages may include Planning, Launch, Under Construction, Near Completion, Completed, On Hold.

Project detail must show summary, building list, inventory distribution, construction progress and related enquiries/bookings.

## 7. Buildings, floors and units

Hierarchy: Project → Building/Tower → Floor → Unit.

Building fields: code, name, total floors, total units, construction status.

Floor fields: floor number/label, plan, unit count.

Unit fields: unit code, floor, configuration, area, facing, price, status, assigned customer, hold expiry and notes.

Unit statuses: Available, On Hold, Reserved, Booked, Sold, Blocked.

A visual floor explorer should show unit status and allow a unit detail panel. Use both color and text/status labels.

## 8. Deals and pipeline

### Pipeline stages
New Opportunity, Initial Discussion, Property Shortlisted, Site Visit Completed, Offer Submitted, Negotiation, Booking Initiated, Agreement Signed, Closed Won, Closed Lost.

### Deal fields
Deal reference, title, customer, lead, property/unit, assigned agent, source, value, expected close date, probability, stage, loss reason, commission estimate, notes.

### Views
Kanban pipeline and table view.

### Actions
Create, edit, move stage, add note, log activity, associate visit, record offer, close won, close lost.

Closed Won should offer a booking creation workflow. Closed Lost should request a reason.

## 9. Site visits and appointments

Fields: visit reference, lead/contact, property/unit, assigned agent, date/time, duration, location, status, feedback, outcome and follow-up.

Statuses: Requested, Scheduled, Confirmed, Completed, Rescheduled, Cancelled, No Show.

Views: calendar and list. Actions: schedule, confirm, reschedule, cancel, complete and add feedback.

## 10. Agents and teams

Agent fields: name, employee/reference ID, phone, email, team, manager, active status, assigned leads, open deals, visits and target.

Team fields: team name, manager, members, region and target.

Show workload and performance without presenting unsupported claims.

## 11. Brokers and partners

Fields: partner ID, individual/company name, contact, service area, agreement, referral rate, referred leads, closed transactions, payable commission and payment status.

Actions: register partner, assign referral, view referred pipeline, calculate illustrative commission and mark demo payout status.

## 12. Bookings

A booking is linked to a deal and property/unit.

Fields: booking reference, customer, property/unit, deal, booking date, booking amount, agreed value, payment plan, status, agent, documents.

Statuses: Draft, Pending Confirmation, Confirmed, Cancelled, Converted to Sale.

Booking flow:
1. Start from a Closed Won deal or reserved unit.
2. Confirm customer and unit.
3. Enter agreed amount and booking amount.
4. Add installment schedule.
5. Generate a demo booking summary.
6. Update unit status to Booked when appropriate.

## 13. Payments and installments

Payment fields: reference, booking, customer, amount, type, method, due date, received date, status, receipt number and notes.

Installment fields: booking, sequence, due date, expected amount, received amount, outstanding amount and status.

Statuses: Paid, Pending, Partially Paid, Overdue, Refunded.

The demo must not process actual money. “Mark as received” changes mock records only and must use explicit wording.

## 14. Invoices and receipts

Provide printable or downloadable demo documents if implemented. Include reference number, customer, linked booking, line description, amount, date, status and organization details. Do not claim legal or tax compliance.

## 15. Commissions

Commission record fields: transaction, recipient (agent/broker), basis, rate, calculated amount, approval status, payment status and paid date.

Commission basis should be configurable in mock data: percentage of deal value or fixed amount. Clearly label calculations as illustrative.

## 16. Documents

Categories: identity, ownership, listing agreement, sale agreement, rental agreement, booking form, allotment letter, payment receipt, floor plan, brochure and other.

Fields: document reference, file name, category, related entity, upload date, uploaded by, verification state and expiry date.

Actions: upload mock/local file, preview supported file, download, rename, categorize, archive. Do not represent a demo verification status as legal verification.

## 17. Marketing and lead sources

Campaign fields: name, channel, objective, budget, spend, start/end date, source, leads, qualified leads, conversions and status.

Channels: Website, Google Ads, Facebook, Instagram, property portal, referral, walk-in, phone enquiry, event.

Show cost per lead and illustrative ROI only when the required data exists.

## 18. Activities and follow-ups

Activity types: call, email, meeting, site visit, note, task, message and status change.

Fields: subject, type, related record, owner, due date, completion date, outcome and notes.

Provide timeline and task list. Overdue items should be calculated from dates and status.

## 19. Reports

See `10-analytics-and-reporting.md`.

## 20. Settings and automation

Settings:
- Organization profile
- Currency and locale
- Lead stages
- Deal stages
- Property types
- Lead sources
- Notification preferences
- Custom fields (demo)
- Import/export preferences

Automation examples:
- Assign new leads by round-robin simulation.
- Create follow-up reminder when a lead is qualified.
- Notify assigned agent when a site visit is scheduled.
- Flag overdue installments.
- Notify manager when a deal is marked Closed Won.

Automation must show a clear rule, trigger, condition and action. Do not create a fake automation builder with nonfunctional controls.
