# 06 — Data Model and Mock Data

## 1. Data principles

- Use stable IDs, not array indexes, for relationships.
- Keep entities in normalized collections or well-defined stores.
- Derive summaries from source records.
- Use a shared data service so changes appear across modules.
- Keep seed data deterministic so screenshots and demos are repeatable.
- Use fictional people and fictional contact details.
- Do not use real personal data.

## 2. Core entities

### User
```ts
type User = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
  roleId: string;
  teamId?: string;
  managerId?: string;
  status: "Active" | "Inactive";
};
```

### Lead
```ts
type Lead = {
  id: string;
  name: string;
  email?: string;
  phone: string;
  leadType: "Buyer" | "Seller" | "Tenant" | "Landlord" | "Investor";
  requirement: "Buy" | "Sell" | "Rent" | "Lease" | "Invest";
  sourceId: string;
  campaignId?: string;
  status: string;
  priority: "Low" | "Medium" | "High";
  budgetMin?: number;
  budgetMax?: number;
  preferredLocations: string[];
  propertyTypes: string[];
  interestedPropertyIds: string[];
  assignedAgentId: string;
  contactId?: string;
  createdAt: string;
  lastContactAt?: string;
  nextFollowUpAt?: string;
  notes: string[];
};
```

### Contact
```ts
type Contact = {
  id: string;
  name: string;
  email?: string;
  phone: string;
  types: string[];
  address?: string;
  preferredLocations?: string[];
  budgetMin?: number;
  budgetMax?: number;
  assignedOwnerId?: string;
};
```

### Property
```ts
type Property = {
  id: string;
  code: string;
  title: string;
  category: "Residential" | "Commercial" | "Land";
  type: string;
  transactionType: "Sale" | "Rent" | "Lease";
  status: string;
  price: number;
  currency: "INR";
  city: string;
  locality: string;
  address: string;
  areaSqFt?: number;
  bedrooms?: number;
  bathrooms?: number;
  parking?: number;
  ownerId: string;
  assignedAgentId: string;
  imageUrls: string[];
  description: string;
  amenityIds: string[];
  createdAt: string;
};
```

### Project hierarchy
```ts
type Project = {
  id: string;
  code: string;
  name: string;
  developer: string;
  city: string;
  address: string;
  status: string;
  expectedCompletion?: string;
  buildingIds: string[];
};

type Building = {
  id: string;
  projectId: string;
  code: string;
  name: string;
  totalFloors: number;
  floorIds: string[];
};

type Floor = {
  id: string;
  buildingId: string;
  label: string;
  unitIds: string[];
};

type Unit = {
  id: string;
  code: string;
  floorId: string;
  configuration: string;
  areaSqFt: number;
  price: number;
  status: "Available" | "On Hold" | "Reserved" | "Booked" | "Sold" | "Blocked";
  bookingId?: string;
};
```

### Deal
```ts
type Deal = {
  id: string;
  title: string;
  leadId?: string;
  contactId: string;
  propertyId?: string;
  unitId?: string;
  assignedAgentId: string;
  stage: string;
  value: number;
  probability: number;
  expectedCloseDate?: string;
  lostReason?: string;
  createdAt: string;
  updatedAt: string;
};
```

### SiteVisit
```ts
type SiteVisit = {
  id: string;
  leadId?: string;
  contactId: string;
  propertyId?: string;
  unitId?: string;
  agentId: string;
  scheduledAt: string;
  durationMinutes: number;
  status: string;
  feedback?: string;
};
```

### Booking, payment and installment
```ts
type Booking = {
  id: string;
  dealId: string;
  contactId: string;
  propertyId?: string;
  unitId?: string;
  bookingDate: string;
  agreedValue: number;
  bookingAmount: number;
  status: string;
  installmentIds: string[];
};

type Payment = {
  id: string;
  bookingId: string;
  amount: number;
  method: string;
  type: string;
  dueDate?: string;
  receivedAt?: string;
  status: string;
  receiptNumber?: string;
};

type Installment = {
  id: string;
  bookingId: string;
  sequence: number;
  dueDate: string;
  expectedAmount: number;
  receivedAmount: number;
  status: string;
};
```

Additional entities: PropertyOwner, Broker, Team, Commission, Document, Campaign, LeadSource, Activity, Notification, Role and Permission.

## 3. Relationships

```text
User ── belongs to ── Role
User ── belongs to ── Team
Lead ── assigned to ── User
Lead ── interested in ── Property[]
Lead ── converts to ── Contact
Property ── owned by ── PropertyOwner
Property ── assigned to ── User
Project ── contains ── Building[]
Building ── contains ── Floor[]
Floor ── contains ── Unit[]
Deal ── references ── Contact
Deal ── references ── Property or Unit
Deal ── assigned to ── User
SiteVisit ── references ── Lead/Contact + Property/Unit + User
Booking ── created from ── Deal
Booking ── has ── Payment[] and Installment[]
Commission ── references ── Deal/Booking + User/Broker
Activity ── references ── related entity
Document ── references ── related entity
```

## 4. Suggested demo dataset

| Entity | Suggested count |
|---|---:|
| Users and agents | 18 |
| Teams | 4 |
| Leads | 120 |
| Contacts | 90 |
| Property owners | 35 |
| Properties | 75 |
| Projects | 12 |
| Buildings | 24 |
| Floors | 100 |
| Units | 160 |
| Deals | 65 |
| Site visits | 45 |
| Brokers | 20 |
| Bookings | 30 |
| Payments | 100 |
| Installments | 75 |
| Documents | 120 |
| Campaigns | 15 |
| Activities | 250 |

Counts are targets, not fixed requirements. Keep relationships valid.

## 5. Geographic and currency conventions

Use fictional demo records in Indian cities such as Ahmedabad, Vadodara, Surat, Gandhinagar, Mumbai, Pune and Bengaluru. Use INR formatting, Indian digit grouping and realistic localities. Do not imply that fictional listings are available in the real market.

Example formatting:
- ₹78,50,000
- ₹1,25,00,000
- ₹32,000 / month
- 1,450 sq. ft.

Use `Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 })` for consistent currency formatting.

## 6. Data consistency rules

- Every referenced ID must exist.
- A sold property must not appear as available.
- A booked unit must have a corresponding booking or an explicit demo hold state.
- A Closed Won deal should have a booking if the demo workflow requires booking.
- Payment totals must not exceed agreed value unless an overpayment/refund case is explicitly modelled.
- Received amount cannot exceed expected amount without an adjustment record.
- Commission must derive from a defined rate or fixed amount.
- Dashboard metrics must use the same filters and source records as reports.

## 7. KPI calculations

- **Active leads:** leads not in Converted or Lost status.
- **Qualified leads:** leads in Qualified or later active sales stages, according to the chosen stage definition.
- **Open deals:** deals not Closed Won or Closed Lost.
- **Closed won value:** sum of value for Closed Won deals in the selected period.
- **Available inventory:** properties/units with Available status, counted separately by entity type.
- **Collection received:** sum of received payment amounts, less refunds if modeled.
- **Outstanding:** sum of expected installment amounts minus received amounts, excluding cancelled/refunded schedules as defined.
- **Lead conversion rate:** converted leads divided by eligible leads in the same period. State the denominator clearly.
- **Cost per lead:** campaign spend divided by leads attributed to that campaign.
- **Commission estimate:** transaction basis multiplied by configured rate, or configured fixed amount.

## 8. Persistence

For a frontend-first demo:
- Use a centralized store.
- Seed initial records deterministically.
- Persist user changes to localStorage or IndexedDB.
- Provide a “Reset demo data” action in settings.
- Version the local storage schema.
- Do not store secrets or sensitive real customer data in browser storage.

Optional Express/MongoDB layer may replace local persistence later without changing the UI's domain interfaces.
