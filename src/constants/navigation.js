import {
  LayoutDashboard,
  Briefcase,
  Calendar,
  UserPlus,
  Users,
  Building2,
  Handshake,
  GitBranch,
  Activity,
  Clock,
  Home,
  Layers,
  UserCheck,
  MapPin,
  FileText,
  Network,
  UsersRound,
  BookOpenCheck,
  CreditCard,
  Receipt,
  Percent,
  BarChart3,
  UserCog,
  ShieldCheck,
  Palette,
  Settings,
  FileSpreadsheet,
  Grid2X2,
  KeyRound,
  Landmark,
  Megaphone,
} from 'lucide-react';

export const NAV_GROUPS = [
  {
    id: 'workspace',
    label: 'Workspace',
    items: [
      { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard, module: 'dashboard' },
      { label: 'My Workspace', to: '/workspace', icon: Briefcase, module: 'dashboard' },
      { label: 'Calendar', to: '/calendar', icon: Calendar, module: 'visits' },
    ],
  },
  {
    id: 'sales',
    label: 'Sales & Relationships',
    items: [
      {
        id: 'leads-menu',
        label: 'Leads',
        icon: UserPlus,
        children: [
          { label: 'All Leads', to: '/leads', icon: UserPlus, module: 'leads' },
          { label: 'Follow-ups', to: '/follow-ups', icon: Clock, module: 'leads' },
          { label: 'Activities', to: '/activities', icon: Activity, module: 'leads' },
        ],
      },
      {
        id: 'customers-menu',
        label: 'Customers',
        icon: Users,
        children: [
          { label: 'Contacts', to: '/contacts', icon: Users, module: 'contacts' },
          { label: 'Companies', to: '/companies', icon: Building2, module: 'contacts' },
        ],
      },
      {
        id: 'deals-menu',
        label: 'Deals & Quotes',
        icon: Handshake,
        children: [
          { label: 'All Deals', to: '/deals', icon: Handshake, module: 'deals' },
          { label: 'Sales Pipeline', to: '/pipeline', icon: GitBranch, module: 'deals' },
          { label: 'Cost Sheets & Quotes', to: '/quotations', icon: FileSpreadsheet, module: 'deals' },
        ],
      },
    ],
  },
  {
    id: 'operations',
    label: 'Property Operations',
    items: [
      {
        id: 'properties-menu',
        label: 'Properties',
        icon: Home,
        children: [
          { label: 'Listings', to: '/properties', icon: Home, module: 'properties' },
          { label: 'Property Owners', to: '/owners', icon: UserCheck, module: 'properties' },
          { label: 'Possession & Handover', to: '/handover', icon: KeyRound, module: 'properties' },
        ],
      },
      {
        id: 'projects-menu',
        label: 'Projects',
        icon: Layers,
        children: [
          { label: 'All Projects', to: '/projects', icon: Layers, module: 'projects' },
          { label: 'Availability Matrix', to: '/availability', icon: Grid2X2, module: 'projects' },
        ],
      },
      { label: 'Site Visits', to: '/site-visits', icon: MapPin, module: 'visits' },
      { label: 'Documents', to: '/documents', icon: FileText, module: 'documents' },
    ],
  },
  {
    id: 'network',
    label: 'Business Network',
    items: [
      {
        id: 'network-menu',
        label: 'Partners & Growth',
        icon: Network,
        children: [
          { label: 'Brokers & Partners', to: '/brokers', icon: Network, module: 'network' },
          { label: 'Agents & Teams', to: '/agents', icon: UsersRound, module: 'network' },
          { label: 'Campaigns', to: '/campaigns', icon: Megaphone, module: 'network' },
        ],
      },
    ],
  },
  {
    id: 'finance',
    label: 'Financial Management',
    items: [
      { label: 'Bookings', to: '/bookings', icon: BookOpenCheck, module: 'finance' },
      {
        id: 'billing-menu',
        label: 'Payments & Loans',
        icon: CreditCard,
        children: [
          { label: 'Payments', to: '/payments', icon: CreditCard, module: 'finance' },
          { label: 'Invoices', to: '/invoices', icon: Receipt, module: 'finance' },
          { label: 'Home Loans', to: '/loans', icon: Landmark, module: 'finance' },
          { label: 'Commissions', to: '/commissions', icon: Percent, module: 'finance' },
        ],
      },
    ],
  },
  {
    id: 'management',
    label: 'Management',
    items: [
      { label: 'Reports & Analytics', to: '/reports', icon: BarChart3, module: 'reports' },
      {
        id: 'access-menu',
        label: 'Users & Access',
        icon: UserCog,
        children: [
          { label: 'User Management', to: '/users', icon: UserCog, module: 'admin' },
          { label: 'Roles & Permissions', to: '/roles', icon: ShieldCheck, module: 'admin' },
        ],
      },
      {
        id: 'settings-menu',
        label: 'Customization',
        icon: Settings,
        children: [
          { label: 'Theme & Style', to: '/theme', icon: Palette, module: 'dashboard' },
          { label: 'Settings', to: '/settings', icon: Settings, module: 'admin' },
        ],
      },
    ],
  },
];

export function getGroupLeafRoutes(group) {
  return group.items.flatMap((item) => (item.children ? item.children : [item]));
}
