export const ROLE_THEMES = {
  'role-super-admin': {
    label: 'Super Admin',
    skinHex: 0x0d4f6b,
    bellyHex: 0xd9f2f7,
    darkHex: 0x083145,
    ringHex: 0x13b8b0,
  },
  'role-admin': {
    label: 'Admin',
    skinHex: 0x175a78,
    bellyHex: 0xe2f3fa,
    darkHex: 0x0d384d,
    ringHex: 0x13b8b0,
  },
  'role-sales-manager': {
    label: 'Sales Manager',
    skinHex: 0x0e8b8f,
    bellyHex: 0xfff2d6,
    darkHex: 0x095c60,
    ringHex: 0xf2a23a,
  },
  'role-sales-agent': {
    label: 'Sales Agent',
    skinHex: 0x0fa3a8,
    bellyHex: 0xdff5f5,
    darkHex: 0x0a777c,
    ringHex: 0x13b8b0,
  },
  'role-property-manager': {
    label: 'Property Manager',
    skinHex: 0x229263,
    bellyHex: 0xe1f7eb,
    darkHex: 0x166342,
    ringHex: 0x27a66a,
  },
  'role-accountant': {
    label: 'Accountant',
    skinHex: 0x3b5b9d,
    bellyHex: 0xe6ecfa,
    darkHex: 0x253b6b,
    ringHex: 0x527fa5,
  },
  'role-broker': {
    label: 'Broker',
    skinHex: 0xd17d1f,
    bellyHex: 0xfff1dc,
    darkHex: 0x8f520e,
    ringHex: 0xf2a23a,
  },
};

export const APP_ROUTES = [
  { path: '/dashboard', title: 'Dashboard', group: 'Workspace', module: 'dashboard', action: 'view', description: 'KPIs, pipeline progress, featured listings, and schedule' },
  { path: '/workspace', title: 'My Workspace', group: 'Workspace', module: 'dashboard', action: 'view', description: 'Personal tasks, upcoming visits, and lead queue' },
  { path: '/calendar', title: 'Calendar', group: 'Workspace', module: 'visits', action: 'view', description: 'Month, week, and day schedule for visits and tasks' },

  { path: '/leads', title: 'Leads', group: 'Sales & Relationships', module: 'leads', action: 'view', description: 'Lead directory, scoring, filtering, and conversion' },
  { path: '/leads/:leadId', title: 'Lead Detail', group: 'Sales & Relationships', module: 'leads', action: 'view', description: 'Lead profile, matched properties, and notes' },
  { path: '/contacts', title: 'Contacts', group: 'Sales & Relationships', module: 'contacts', action: 'view', description: 'Customer and investor directory' },
  { path: '/contacts/:contactId', title: 'Contact Detail', group: 'Sales & Relationships', module: 'contacts', action: 'view', description: 'Customer profile, deals, bookings, and visits' },
  { path: '/companies', title: 'Companies', group: 'Sales & Relationships', module: 'contacts', action: 'view', description: 'Corporate buyers, tenants, and family offices' },
  { path: '/deals', title: 'Deals', group: 'Sales & Relationships', module: 'deals', action: 'view', description: 'Deal records, closing probabilities, and booking conversion' },
  { path: '/deals/:dealId', title: 'Deal Detail', group: 'Sales & Relationships', module: 'deals', action: 'view', description: 'Deal workspace, notes, and booking workflow' },
  { path: '/pipeline', title: 'Sales Pipeline', group: 'Sales & Relationships', module: 'deals', action: 'view', description: 'Interactive drag-and-drop Kanban pipeline' },
  { path: '/activities', title: 'Activities', group: 'Sales & Relationships', module: 'leads', action: 'view', description: 'Calls, notes, site visits, and status logs' },
  { path: '/follow-ups', title: 'Follow-ups', group: 'Sales & Relationships', module: 'leads', action: 'view', description: 'Pending customer follow-ups queue' },

  { path: '/properties', title: 'Properties', group: 'Property Operations', module: 'properties', action: 'view', description: 'Residential, commercial, industrial, and land listings' },
  { path: '/properties/:propertyId', title: 'Property Detail', group: 'Property Operations', module: 'properties', action: 'view', description: 'Gallery, specifications, owner, and inquiries' },
  { path: '/projects', title: 'Projects', group: 'Property Operations', module: 'projects', action: 'view', description: 'Developer projects and construction progress' },
  { path: '/projects/:projectId', title: 'Project Detail', group: 'Property Operations', module: 'projects', action: 'view', description: 'Towers, floors, and unit inventory explorer' },
  { path: '/owners', title: 'Property Owners', group: 'Property Operations', module: 'properties', action: 'view', description: 'Landlords, developers, and listing mandates' },
  { path: '/site-visits', title: 'Site Visits', group: 'Property Operations', module: 'visits', action: 'view', description: 'Schedule, complete, reschedule, and cancel visits' },
  { path: '/documents', title: 'Documents', group: 'Property Operations', module: 'documents', action: 'view', description: 'Deeds, KYC, agreements, and receipts' },

  { path: '/brokers', title: 'Brokers & Partners', group: 'Business Network', module: 'network', action: 'view', description: 'Channel partner firms, referrals, and commission rates' },
  { path: '/agents', title: 'Agents & Teams', group: 'Business Network', module: 'network', action: 'view', description: 'Regional sales squads and advisor targets' },

  { path: '/bookings', title: 'Bookings', group: 'Financial Management', module: 'finance', action: 'view', description: 'Property reservations and payment plans' },
  { path: '/payments', title: 'Payments', group: 'Financial Management', module: 'finance', action: 'view', description: 'Installment collections and outstanding balances' },
  { path: '/invoices', title: 'Invoices', group: 'Financial Management', module: 'finance', action: 'view', description: 'Demand notes and printable receipts' },
  { path: '/commissions', title: 'Commissions', group: 'Financial Management', module: 'finance', action: 'view', description: 'Agent and broker payouts' },

  { path: '/reports', title: 'Reports & Analytics', group: 'Management', module: 'reports', action: 'view', description: 'Revenue, conversion, source, and advisor charts' },
  { path: '/users', title: 'User Management', group: 'Management', module: 'admin', action: 'view', description: 'Create, edit, activate/deactivate, and assign roles' },
  { path: '/roles', title: 'Roles & Route Access', group: 'Management', module: 'admin', action: 'view', description: 'RBAC permissions matrix and route access control' },
  { path: '/settings', title: 'Settings', group: 'Management', module: 'admin', action: 'view', description: 'Organization profile and pipeline configuration' },
];
