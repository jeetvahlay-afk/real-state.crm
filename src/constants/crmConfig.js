export const CITIES = [
  'Ahmedabad',
  'Gandhinagar',
  'Surat',
  'Vadodara',
  'Mumbai',
  'Pune',
  'Bengaluru',
];

export const LEAD_STATUSES = [
  'New',
  'Contacted',
  'Qualified',
  'Site Visit Scheduled',
  'Negotiation',
  'Converted',
  'Lost',
];

export const LEAD_PRIORITIES = ['High', 'Medium', 'Low'];

export const LEAD_TYPES = ['Buyer', 'Investor', 'Tenant', 'Seller', 'Landlord'];

export const LEAD_SOURCES = [
  { id: 'src-web', name: 'Website Enquiry', channel: 'Website' },
  { id: 'src-99acres', name: '99acres Portal', channel: 'Property Portal' },
  { id: 'src-magicbricks', name: 'MagicBricks', channel: 'Property Portal' },
  { id: 'src-meta', name: 'Instagram & Meta Ads', channel: 'Social Ads' },
  { id: 'src-google', name: 'Google Search Ads', channel: 'Google Ads' },
  { id: 'src-broker', name: 'Broker Referral', channel: 'Referral' },
  { id: 'src-walkin', name: 'Site Walk-in', channel: 'Walk-in' },
];

export const PROPERTY_CATEGORIES = ['Residential', 'Commercial', 'Industrial', 'Land'];

export const PROPERTY_TYPES = [
  'Apartment',
  'Villa',
  'Penthouse',
  'Residential',
  'Commercial',
  'Office',
  'Shop',
  'Industrial',
  'Land',
];

export const PROPERTY_AVAILABILITY = ['Available', 'Reserved', 'Sold', 'Rented', 'Unlisted'];

export const DEAL_STAGES = [
  { id: 'New Leads', label: 'New Leads', color: 'var(--color-navy-900)', probability: 15 },
  { id: 'Contacted', label: 'Contacted', color: 'var(--color-teal-600)', probability: 30 },
  { id: 'Qualified', label: 'Qualified', color: 'var(--color-success)', probability: 50 },
  { id: 'Site Visit', label: 'Site Visit', color: 'var(--color-warning)', probability: 65 },
  { id: 'Negotiation', label: 'Negotiation', color: 'var(--color-purple)', probability: 80 },
  { id: 'Closed Won', label: 'Closed Won', color: 'var(--color-success)', probability: 100 },
  { id: 'Closed Lost', label: 'Closed Lost', color: 'var(--color-danger)', probability: 0 },
];

export const SITE_VISIT_STATUSES = [
  'Scheduled',
  'Confirmed',
  'Completed',
  'Rescheduled',
  'Cancelled',
];

export const BOOKING_STATUSES = ['Draft', 'Pending Confirmation', 'Confirmed', 'Converted to Sale', 'Cancelled'];

export const PAYMENT_STATUSES = ['Paid', 'Pending', 'Partially Paid', 'Overdue', 'Refunded'];

export const PAYMENT_METHODS = ['RTGS / NEFT', 'UPI', 'Cheque', 'Demand Draft', 'Bank Transfer'];

export const DOCUMENT_CATEGORIES = [
  'Property Document',
  'Customer KYC',
  'Agreement',
  'Booking Document',
  'Payment Receipt',
  'Floor Plan',
  'Brochure',
];

export const PROJECT_STATUSES = [
  'Planning',
  'Launch',
  'Under Construction',
  'Near Completion',
  'Completed',
];

export const UNIT_STATUSES = ['Available', 'On Hold', 'Reserved', 'Booked', 'Sold'];

export const PERMISSION_MODULES = [
  { id: 'dashboard', label: 'Dashboard, Workspace & Theme' },
  { id: 'leads', label: 'Leads & Follow-ups' },
  { id: 'contacts', label: 'Contacts & Companies' },
  { id: 'properties', label: 'Properties & Owners' },
  { id: 'projects', label: 'Projects & Inventory' },
  { id: 'deals', label: 'Deals & Sales Pipeline' },
  { id: 'visits', label: 'Calendar & Site Visits' },
  { id: 'network', label: 'Brokers & Teams' },
  { id: 'finance', label: 'Bookings, Payments & Commissions' },
  { id: 'documents', label: 'Documents' },
  { id: 'reports', label: 'Reports & Analytics' },
  { id: 'admin', label: 'Users, Roles & Settings' },
];

export const PERMISSION_ACTIONS = ['view', 'create', 'edit', 'delete', 'export', 'assign'];

export const STATUS_BADGE_MAP = {
  // Property Availability
  Available: 'bg-success/10 text-success-dark border-success/20',
  'For Sale': 'bg-success text-white border-success',
  'For Rent': 'bg-info text-white border-info',
  Reserved: 'bg-warning/15 text-warning-dark border-warning/25',
  Sold: 'bg-navy-900/10 text-navy-900 border-navy-900/20',
  Rented: 'bg-teal-600/12 text-teal-600 border-teal-600/25',
  Unlisted: 'bg-muted/12 text-muted-slate border-muted/20',

  // Lead Statuses
  New: 'bg-teal-600/12 text-teal-600 border-teal-600/20',
  Contacted: 'bg-info/12 text-info-dark border-info/20',
  Qualified: 'bg-success/12 text-success-dark border-success/20',
  'Site Visit Scheduled': 'bg-purple/12 text-purple-dark border-purple/20',
  Negotiation: 'bg-warning/15 text-warning-dark border-warning/25',
  Converted: 'bg-success text-white border-success',
  Lost: 'bg-danger/12 text-danger-dark border-danger/20',

  // Priority
  High: 'bg-danger/12 text-danger-dark border-danger/20',
  Medium: 'bg-warning/15 text-warning-dark border-warning/25',
  Low: 'bg-muted/12 text-muted-slate border-muted/20',

  // Visits & Bookings & Payments
  Confirmed: 'bg-success/12 text-success-dark border-success/20',
  Scheduled: 'bg-info/12 text-info-dark border-info/20',
  Completed: 'bg-teal-600/12 text-teal-600 border-teal-600/20',
  Rescheduled: 'bg-warning/15 text-warning-dark border-warning/25',
  Cancelled: 'bg-danger/12 text-danger-dark border-danger/20',
  Paid: 'bg-success/12 text-success-dark border-success/20',
  Pending: 'bg-warning/15 text-warning-dark border-warning/25',
  'Partially Paid': 'bg-info/12 text-info-dark border-info/20',
  Overdue: 'bg-danger/12 text-danger-dark border-danger/20',
  Refunded: 'bg-muted/12 text-muted-slate border-muted/20',
  'Pending Confirmation': 'bg-warning/15 text-warning-dark border-warning/25',
  'Converted to Sale': 'bg-success/12 text-success-dark border-success/20',
  Draft: 'bg-muted/12 text-muted-slate border-muted/20',
  Active: 'bg-success/12 text-success-dark border-success/20',
  Inactive: 'bg-muted/12 text-muted-slate border-muted/20',
  Approved: 'bg-teal-600/12 text-teal-600 border-teal-600/20',
  'On Hold': 'bg-warning/15 text-warning-dark border-warning/25',
  Booked: 'bg-navy-900/12 text-navy-900 border-navy-900/25',
  Sent: 'bg-info/12 text-info-dark border-info/20',
  Expired: 'bg-danger/12 text-danger-dark border-danger/20',
  Applied: 'bg-info/12 text-info-dark border-info/20',
  Sanctioned: 'bg-teal-600/12 text-teal-600 border-teal-600/20',
  Disbursed: 'bg-success/12 text-success-dark border-success/20',
  Snagging: 'bg-warning/15 text-warning-dark border-warning/25',
  'NOC Ready': 'bg-teal-600/12 text-teal-600 border-teal-600/20',
  'Keys Handed Over': 'bg-success/12 text-success-dark border-success/20',
  Paused: 'bg-muted/12 text-muted-slate border-muted/20',
};
