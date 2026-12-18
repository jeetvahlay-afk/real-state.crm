import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import AppLayout from '../layouts/AppLayout';
import AccessRestricted from '../components/common/AccessRestricted';
import { useCRM } from '../context/CRMContext';

const LoginPage = lazy(() => import('../pages/Auth/LoginPage'));
const DashboardPage = lazy(() => import('../pages/Dashboard/DashboardPage'));
const WorkspacePage = lazy(() => import('../pages/Workspace/WorkspacePage'));
const CalendarPage = lazy(() => import('../pages/Calendar/CalendarPage'));
const LeadsPage = lazy(() => import('../pages/Leads/LeadsPage'));
const LeadDetailPage = lazy(() => import('../pages/Leads/LeadDetailPage'));
const ContactsPage = lazy(() => import('../pages/Contacts/ContactsPage'));
const ContactDetailPage = lazy(() => import('../pages/Contacts/ContactDetailPage'));
const CompaniesPage = lazy(() => import('../pages/Contacts/CompaniesPage'));
const DealsPage = lazy(() => import('../pages/Deals/DealsPage'));
const DealDetailPage = lazy(() => import('../pages/Deals/DealDetailPage'));
const PipelinePage = lazy(() => import('../pages/Pipeline/PipelinePage'));
const ActivitiesPage = lazy(() => import('../pages/Activities/ActivitiesPage'));
const PropertiesPage = lazy(() => import('../pages/Properties/PropertiesPage'));
const PropertyDetailPage = lazy(() => import('../pages/Properties/PropertyDetailPage'));
const OwnersPage = lazy(() => import('../pages/Properties/OwnersPage'));
const ProjectsPage = lazy(() => import('../pages/Projects/ProjectsPage'));
const ProjectDetailPage = lazy(() => import('../pages/Projects/ProjectDetailPage'));
const SiteVisitsPage = lazy(() => import('../pages/SiteVisits/SiteVisitsPage'));
const DocumentsPage = lazy(() => import('../pages/Documents/DocumentsPage'));
const BrokersPage = lazy(() => import('../pages/Brokers/BrokersPage'));
const AgentsPage = lazy(() => import('../pages/Agents/AgentsPage'));
const BookingsPage = lazy(() => import('../pages/Bookings/BookingsPage'));
const PaymentsPage = lazy(() => import('../pages/Payments/PaymentsPage'));
const InvoicesPage = lazy(() => import('../pages/Payments/InvoicesPage'));
const CommissionsPage = lazy(() => import('../pages/Commissions/CommissionsPage'));
const ReportsPage = lazy(() => import('../pages/Reports/ReportsPage'));
const UsersPage = lazy(() => import('../pages/Users/UsersPage'));
const RolesPage = lazy(() => import('../pages/Users/RolesPage'));
const SettingsPage = lazy(() => import('../pages/Settings/SettingsPage'));
const ThemePage = lazy(() => import('../pages/Settings/ThemePage'));
const QuotationsPage = lazy(() => import('../pages/Sales/QuotationsPage'));
const AvailabilityMatrixPage = lazy(() => import('../pages/Properties/AvailabilityMatrixPage'));
const HandoverPage = lazy(() => import('../pages/Properties/HandoverPage'));
const LoansPage = lazy(() => import('../pages/Payments/LoansPage'));
const CampaignsPage = lazy(() => import('../pages/Brokers/CampaignsPage'));
const NotFoundPage = lazy(() => import('../pages/NotFoundPage'));

function PageSkeleton() {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="h-8 w-56 rounded-lg bg-edge" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-24 rounded-xl bg-white border border-edge" />
        ))}
      </div>
      <div className="h-72 rounded-xl bg-white border border-edge" />
    </div>
  );
}

function RequireAuth({ children }) {
  const { isAuthenticated } = useCRM();
  const location = useLocation();
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  return children;
}

function RouteGuard({ module, title, children }) {
  const { canAccessRoute } = useCRM();
  const location = useLocation();

  useEffect(() => {
    document.title = title ? `${title} | SkyVista CRM` : 'SkyVista CRM';
  }, [title]);

  if (!canAccessRoute(location.pathname, module)) {
    return <AccessRestricted />;
  }
  return children;
}

export default function AppRouter() {
  const { isAuthenticated } = useCRM();

  return (
    <BrowserRouter>
      <Suspense fallback={<PageSkeleton />}>
        <Routes>
          <Route
            path="/"
            element={<Navigate to={isAuthenticated ? '/dashboard' : '/login'} replace />}
          />
          <Route path="/login" element={<LoginPage />} />
          <Route
            element={
              <RequireAuth>
                <AppLayout />
              </RequireAuth>
            }
          >
            <Route
              path="/dashboard"
              element={
                <RouteGuard module="dashboard" title="Dashboard">
                  <DashboardPage />
                </RouteGuard>
              }
            />
            <Route
              path="/workspace"
              element={
                <RouteGuard module="dashboard" title="My Workspace">
                  <WorkspacePage />
                </RouteGuard>
              }
            />
            <Route
              path="/calendar"
              element={
                <RouteGuard module="visits" title="Calendar">
                  <CalendarPage />
                </RouteGuard>
              }
            />

            <Route
              path="/leads"
              element={
                <RouteGuard module="leads" title="Leads">
                  <LeadsPage />
                </RouteGuard>
              }
            />
            <Route
              path="/leads/:leadId"
              element={
                <RouteGuard module="leads" title="Lead Detail">
                  <LeadDetailPage />
                </RouteGuard>
              }
            />
            <Route
              path="/contacts"
              element={
                <RouteGuard module="contacts" title="Contacts">
                  <ContactsPage />
                </RouteGuard>
              }
            />
            <Route
              path="/contacts/:contactId"
              element={
                <RouteGuard module="contacts" title="Contact Detail">
                  <ContactDetailPage />
                </RouteGuard>
              }
            />
            <Route
              path="/companies"
              element={
                <RouteGuard module="contacts" title="Companies">
                  <CompaniesPage />
                </RouteGuard>
              }
            />

            <Route
              path="/deals"
              element={
                <RouteGuard module="deals" title="Deals">
                  <DealsPage />
                </RouteGuard>
              }
            />
            <Route
              path="/deals/:dealId"
              element={
                <RouteGuard module="deals" title="Deal Detail">
                  <DealDetailPage />
                </RouteGuard>
              }
            />
            <Route
              path="/pipeline"
              element={
                <RouteGuard module="deals" title="Sales Pipeline">
                  <PipelinePage />
                </RouteGuard>
              }
            />

            <Route
              path="/activities"
              element={
                <RouteGuard module="leads" title="Activities">
                  <ActivitiesPage defaultFilter="all" />
                </RouteGuard>
              }
            />
            <Route
              path="/follow-ups"
              element={
                <RouteGuard module="leads" title="Follow-ups">
                  <ActivitiesPage defaultFilter="followups" />
                </RouteGuard>
              }
            />

            <Route
              path="/properties"
              element={
                <RouteGuard module="properties" title="Properties">
                  <PropertiesPage />
                </RouteGuard>
              }
            />
            <Route
              path="/properties/:propertyId"
              element={
                <RouteGuard module="properties" title="Property Detail">
                  <PropertyDetailPage />
                </RouteGuard>
              }
            />
            <Route
              path="/projects"
              element={
                <RouteGuard module="projects" title="Projects">
                  <ProjectsPage />
                </RouteGuard>
              }
            />
            <Route
              path="/projects/:projectId"
              element={
                <RouteGuard module="projects" title="Project Detail">
                  <ProjectDetailPage />
                </RouteGuard>
              }
            />
            <Route
              path="/owners"
              element={
                <RouteGuard module="properties" title="Property Owners">
                  <OwnersPage />
                </RouteGuard>
              }
            />
            <Route
              path="/site-visits"
              element={
                <RouteGuard module="visits" title="Site Visits">
                  <SiteVisitsPage />
                </RouteGuard>
              }
            />
            <Route
              path="/documents"
              element={
                <RouteGuard module="documents" title="Documents">
                  <DocumentsPage />
                </RouteGuard>
              }
            />

            <Route
              path="/brokers"
              element={
                <RouteGuard module="network" title="Brokers & Partners">
                  <BrokersPage />
                </RouteGuard>
              }
            />
            <Route
              path="/agents"
              element={
                <RouteGuard module="network" title="Agents & Teams">
                  <AgentsPage />
                </RouteGuard>
              }
            />

            <Route
              path="/bookings"
              element={
                <RouteGuard module="finance" title="Bookings">
                  <BookingsPage />
                </RouteGuard>
              }
            />
            <Route
              path="/payments"
              element={
                <RouteGuard module="finance" title="Payments">
                  <PaymentsPage />
                </RouteGuard>
              }
            />
            <Route
              path="/invoices"
              element={
                <RouteGuard module="finance" title="Invoices">
                  <InvoicesPage />
                </RouteGuard>
              }
            />
            <Route
              path="/commissions"
              element={
                <RouteGuard module="finance" title="Commissions">
                  <CommissionsPage />
                </RouteGuard>
              }
            />
            <Route
              path="/quotations"
              element={
                <RouteGuard module="deals" title="Cost Sheets & Quotes">
                  <QuotationsPage />
                </RouteGuard>
              }
            />
            <Route
              path="/availability"
              element={
                <RouteGuard module="projects" title="Availability Matrix">
                  <AvailabilityMatrixPage />
                </RouteGuard>
              }
            />
            <Route
              path="/handover"
              element={
                <RouteGuard module="properties" title="Possession & Handover">
                  <HandoverPage />
                </RouteGuard>
              }
            />
            <Route
              path="/loans"
              element={
                <RouteGuard module="finance" title="Home Loans">
                  <LoansPage />
                </RouteGuard>
              }
            />
            <Route
              path="/campaigns"
              element={
                <RouteGuard module="network" title="Campaigns">
                  <CampaignsPage />
                </RouteGuard>
              }
            />

            <Route
              path="/reports"
              element={
                <RouteGuard module="reports" title="Reports & Analytics">
                  <ReportsPage />
                </RouteGuard>
              }
            />
            <Route
              path="/users"
              element={
                <RouteGuard module="admin" title="User Management">
                  <UsersPage />
                </RouteGuard>
              }
            />
            <Route
              path="/roles"
              element={
                <RouteGuard module="admin" title="Roles & Route Management">
                  <RolesPage />
                </RouteGuard>
              }
            />
            <Route
              path="/theme"
              element={
                <RouteGuard module="dashboard" title="Theme & Style">
                  <ThemePage />
                </RouteGuard>
              }
            />
            <Route
              path="/settings"
              element={
                <RouteGuard module="admin" title="Settings">
                  <SettingsPage />
                </RouteGuard>
              }
            />

            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
