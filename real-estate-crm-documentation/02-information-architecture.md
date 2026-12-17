# 02 — Information Architecture

## 1. Global application shell

The desktop application has three primary regions:

1. **Sidebar:** persistent primary navigation.
2. **Top bar:** global search, quick create, notifications, help and account menu.
3. **Workspace:** breadcrumbs, page title, page actions, filters and page content.

Suggested desktop dimensions:
- Expanded sidebar: 248px.
- Collapsed sidebar: 72px.
- Top bar: 64px.
- Main content horizontal padding: 28–32px.
- Content max width: use available space for tables; constrain forms and reading-heavy detail panels.

## 2. Navigation tree

```text
Overview
  Dashboard
  My Workspace
  Calendar

Sales & Relationships
  Leads
  Contacts
  Companies
  Deals
  Sales Pipeline
  Activities
  Follow-ups

Property Operations
  Properties
  Property Owners
  Projects
  Buildings & Towers
  Floors & Units
  Inventory
  Site Visits

Business Network
  Brokers & Partners
  Agents & Teams
  Referrals
  Commissions

Financial Management
  Bookings
  Payments
  Installments
  Invoices
  Receipts
  Refunds

Documents
  Property Documents
  Agreements
  Contracts
  Customer Documents

Marketing
  Campaigns
  Lead Sources
  Advertisements
  Marketing Analytics

Insights
  Sales Reports
  Lead Reports
  Property Reports
  Agent Performance
  Financial Reports

Administration
  Users
  Roles & Permissions
  Notifications
  Workflow Automation
  Custom Fields
  Activity Logs
  Settings
```

Navigation labels may be hidden by role permissions in the demo, but the user must not be shown dead links.

## 3. Page template standards

### List page
- Breadcrumbs
- Page title and concise purpose statement
- Primary create action
- Search and filters
- Optional summary metrics
- Table or card grid
- Pagination and result count
- Empty and loading states

### Detail page
- Breadcrumbs
- Entity title, identifier and status
- Contextual actions
- Summary section
- Main information sections
- Related records
- Activity timeline
- Sticky or visible action area where useful

### Create/edit page
- Clear title and return path
- Group fields into meaningful sections
- Required-field indicators
- Inline validation
- Save and cancel actions
- Preserve entered data if validation fails

### Dashboard page
- Date range and relevant filters
- KPI strip
- Primary trend visualization
- Operational queues
- Recent activity
- No decorative charts without a business question

## 4. Route conventions

Use readable, stable routes:

```text
/dashboard
/workspace
/calendar

/leads
/leads/new
/leads/:leadId

/contacts
/contacts/:contactId
/companies

/properties
/properties/new
/properties/:propertyId

/projects
/projects/:projectId
/projects/:projectId/buildings
/buildings/:buildingId/floors
/units/:unitId

/deals
/deals/:dealId
/pipeline

/site-visits
/brokers
/agents

/bookings
/bookings/:bookingId
/payments
/installments
/commissions

/documents
/campaigns
/reports
/settings/users
/settings/roles
/settings
```

## 5. Global search

Search should support relevant entities:
- Lead name, phone, email and lead ID
- Contact name and company
- Property name, code, area and location
- Project, building and unit identifiers
- Deal and booking reference
- Broker and agent name

Show grouped results with entity type and a short identifying detail. Selecting a result opens its detail page.

## 6. Quick-create menu

Offer only useful create actions:
- New lead
- New contact
- New property
- New deal
- Schedule site visit
- New task/activity
- New project (permission-dependent)

Do not put every possible module action in the quick-create menu.

## 7. Cross-module relationships

- A lead may be associated with multiple interested properties.
- A contact may be a buyer, seller, tenant, landlord or investor.
- A property belongs to an owner and may be associated with multiple leads.
- A project contains buildings; buildings contain floors; floors contain units.
- A site visit links a customer/lead, property or unit, and assigned agent.
- A deal links a customer, property or unit, and responsible agent.
- A booking is created from a successful deal or unit reservation.
- Payments and installments link to a booking.
- Commissions link to the responsible agent or broker and a closed transaction.
- Activities can reference one or more business records.

## 8. Navigation behavior

- Active page is clearly indicated.
- Sidebar groups expand and collapse.
- Collapsed navigation provides tooltips.
- Breadcrumbs navigate to parent levels.
- Browser back/forward navigation works.
- Refreshing a deep route does not show a blank page.
- Unknown routes show a designed not-found page.
