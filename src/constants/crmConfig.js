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
  { id: 'New Leads', label: 'New Leads', color: '#102B46', probability: 15 },
  { id: 'Contacted', label: 'Contacted', color: '#078C91', probability: 30 },
  { id: 'Qualified', label: 'Qualified', color: '#27A66A', probability: 50 },
  { id: 'Site Visit', label: 'Site Visit', color: '#F2A23A', probability: 65 },
  { id: 'Negotiation', label: 'Negotiation', color: '#7C5CFC', probability: 80 },
  { id: 'Closed Won', label: 'Closed Won', color: '#27A66A', probability: 100 },
  { id: 'Closed Lost', label: 'Closed Lost', color: '#E45B5B', probability: 0 },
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
  { id: 'dashboard', label: 'Dashboard & Workspace' },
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
  Available: 'bg-[#27A66A]/10 text-[#1F8B58] border-[#27A66A]/20',
  'For Sale': 'bg-[#27A66A] text-white border-[#27A66A]',
  'For Rent': 'bg-[#2E7DDF] text-white border-[#2E7DDF]',
  Reserved: 'bg-[#F2A23A]/15 text-[#B86E08] border-[#F2A23A]/25',
  Sold: 'bg-[#102B46]/10 text-[#102B46] border-[#102B46]/20',
  Rented: 'bg-[#078C91]/12 text-[#078C91] border-[#078C91]/25',
  Unlisted: 'bg-[#758397]/12 text-[#5B6778] border-[#758397]/20',

  // Lead Statuses
  New: 'bg-[#078C91]/12 text-[#078C91] border-[#078C91]/20',
  Contacted: 'bg-[#2E7DDF]/12 text-[#2366BC] border-[#2E7DDF]/20',
  Qualified: 'bg-[#27A66A]/12 text-[#1F8B58] border-[#27A66A]/20',
  'Site Visit Scheduled': 'bg-[#7C5CFC]/12 text-[#6442E5] border-[#7C5CFC]/20',
  Negotiation: 'bg-[#F2A23A]/15 text-[#B86E08] border-[#F2A23A]/25',
  Converted: 'bg-[#27A66A] text-white border-[#27A66A]',
  Lost: 'bg-[#E45B5B]/12 text-[#C94141] border-[#E45B5B]/20',

  // Priority
  High: 'bg-[#E45B5B]/12 text-[#C94141] border-[#E45B5B]/20',
  Medium: 'bg-[#F2A23A]/15 text-[#B86E08] border-[#F2A23A]/25',
  Low: 'bg-[#758397]/12 text-[#5B6778] border-[#758397]/20',

  // Visits & Bookings & Payments
  Confirmed: 'bg-[#27A66A]/12 text-[#1F8B58] border-[#27A66A]/20',
  Scheduled: 'bg-[#2E7DDF]/12 text-[#2366BC] border-[#2E7DDF]/20',
  Completed: 'bg-[#078C91]/12 text-[#078C91] border-[#078C91]/20',
  Rescheduled: 'bg-[#F2A23A]/15 text-[#B86E08] border-[#F2A23A]/25',
  Cancelled: 'bg-[#E45B5B]/12 text-[#C94141] border-[#E45B5B]/20',
  Paid: 'bg-[#27A66A]/12 text-[#1F8B58] border-[#27A66A]/20',
  Pending: 'bg-[#F2A23A]/15 text-[#B86E08] border-[#F2A23A]/25',
  'Partially Paid': 'bg-[#2E7DDF]/12 text-[#2366BC] border-[#2E7DDF]/20',
  Overdue: 'bg-[#E45B5B]/12 text-[#C94141] border-[#E45B5B]/20',
  Refunded: 'bg-[#758397]/12 text-[#5B6778] border-[#758397]/20',
  'Pending Confirmation': 'bg-[#F2A23A]/15 text-[#B86E08] border-[#F2A23A]/25',
  'Converted to Sale': 'bg-[#27A66A]/12 text-[#1F8B58] border-[#27A66A]/20',
  Draft: 'bg-[#758397]/12 text-[#5B6778] border-[#758397]/20',
  Active: 'bg-[#27A66A]/12 text-[#1F8B58] border-[#27A66A]/20',
  Inactive: 'bg-[#758397]/12 text-[#5B6778] border-[#758397]/20',
  Approved: 'bg-[#078C91]/12 text-[#078C91] border-[#078C91]/20',
  'On Hold': 'bg-[#F2A23A]/15 text-[#B86E08] border-[#F2A23A]/25',
  Booked: 'bg-[#102B46]/12 text-[#102B46] border-[#102B46]/25',
};
