# 08 — Roles, Permissions and Security

## 1. Demo roles

| Role | Main access |
|---|---|
| Super Admin | All modules and settings |
| Business Owner | Dashboard, reports, finance, sales overview |
| Sales Manager | Team leads, deals, agents, visits and sales reports |
| Sales Agent | Assigned leads, contacts, properties, visits and deals |
| Property Manager | Properties, owners, projects, inventory and documents |
| Project Manager | Assigned projects, buildings, floors and units |
| Finance Manager | Bookings, payments, installments, invoices and commissions |
| Marketing Manager | Campaigns, lead sources and marketing reports |
| Broker/Partner | Own referrals and permitted deal status |

## 2. Permission model

Permission actions:
- View
- Create
- Edit
- Delete
- Assign
- Approve
- Export

Represent permissions as module/action pairs. Example:
```ts
type PermissionAction =
  | "view"
  | "create"
  | "edit"
  | "delete"
  | "assign"
  | "approve"
  | "export";

type RolePermission = {
  module: string;
  actions: PermissionAction[];
};
```

## 3. Example access matrix

| Module | Admin | Owner | Sales Manager | Agent | Finance |
|---|---|---|---|---|---|
| Dashboard | Full | View | Team view | Personal view | Finance view |
| Leads | Full | View | Team manage | Assigned manage | None |
| Properties | Full | View | View | View | View |
| Deals | Full | View | Team manage | Assigned manage | View |
| Site visits | Full | View | Team manage | Assigned manage | None |
| Bookings | Full | View | View | Limited view | Manage |
| Payments | Full | View | View | Limited view | Manage |
| Commissions | Full | View | Team view | Own view | Manage |
| Settings | Full | Limited | None | None | None |

This is an illustrative demo matrix; adjust it to the selected business model.

## 4. Role switching

For demonstration:
- Provide a clearly labelled demo user/role switcher.
- Display the active role in the account menu.
- Update visible navigation and actions.
- Show a helpful restricted-access page when a route is unavailable.
- Do not imply that client-side hiding is secure authorization.

## 5. Audit trail

Record mock activity for important actions:
- Lead created or assigned
- Property status changed
- Deal stage moved
- Booking created
- Payment status changed
- Commission approved
- Document archived
- Permission changed

Each event should include actor, action, entity, timestamp and a concise description.

## 6. Security boundaries

For a public demo:
- Use fictional records and fake contact information.
- Never include API keys, credentials or private tokens in frontend code.
- Do not store sensitive real customer data in localStorage.
- Validate inputs on the server if an API exists.
- Enforce authorization on the server for any real protected operation.
- Restrict file types and sizes if uploads are supported.
- Avoid trusting client-supplied prices, payment status or permission values.
- Do not expose database credentials in the frontend.
- Use HTTPS in hosted environments.

## 7. Honest demo labels

Use clear wording for simulated functions:
- “Demo mode”
- “Sample workspace”
- “Simulated payment status”
- “Illustrative commission”
- “Local demo data”

Do not claim that a payment was actually processed, an agreement legally signed, or a document legally verified.
