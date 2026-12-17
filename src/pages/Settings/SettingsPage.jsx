import React, { useState } from 'react';
import { RefreshCw, Save } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import AccessRestricted from '../../components/common/AccessRestricted';
import { useCRM } from '../../context/CRMContext';
import { DEAL_STAGES, LEAD_SOURCES, PROPERTY_TYPES } from '../../constants/crmConfig';

export default function SettingsPage() {
  const { settings, can, updateSettings, resetDemoData } = useCRM();
  const [form, setForm] = useState(settings);
  const [resetOpen, setResetOpen] = useState(false);

  if (!can('admin', 'view')) {
    return <AccessRestricted moduleName="Settings" />;
  }

  const handleSave = (e) => {
    e.preventDefault();
    updateSettings(form);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Workspace Settings"
        breadcrumbs={[{ label: 'Management', to: '/dashboard' }, { label: 'Settings' }]}
        actions={
          <button
            type="button"
            onClick={() => setResetOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E45B5B]/30 bg-white px-3.5 py-2 text-xs font-semibold text-[#E45B5B] hover:bg-[#E45B5B]/10"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Reset Data
          </button>
        }
      />

      <form onSubmit={handleSave} className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Company & Business Information */}
        <div className="lg:col-span-7 space-y-5">
          <div className="rounded-xl border border-[#E7ECF2] bg-white p-5 space-y-4">
            <h2 className="font-display text-sm font-semibold text-[#172B45]">
              Company Profile & Business Registration
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold">Workspace Name</label>
                <input
                  value={form.companyName}
                  onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                  className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Legal Entity</label>
                <input
                  value={form.legalName}
                  onChange={(e) => setForm({ ...form, legalName: e.target.value })}
                  className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Operations Email</label>
                <input
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Phone</label>
                <input
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">GSTIN</label>
                <input
                  value={form.gstNumber}
                  onChange={(e) => setForm({ ...form, gstNumber: e.target.value })}
                  className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">RERA Registration</label>
                <input
                  value={form.reraRegistration}
                  onChange={(e) => setForm({ ...form, reraRegistration: e.target.value })}
                  className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold">Office Address</label>
                <input
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
                />
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[#E7ECF2] bg-white p-5 space-y-4">
            <h2 className="font-display text-sm font-semibold text-[#172B45]">
              Currency, Automation & Notifications
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold">Currency Format</label>
                <select
                  value={form.currency}
                  onChange={(e) => setForm({ ...form, currency: e.target.value })}
                  className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
                >
                  <option value="INR">INR (₹ Indian Digit Grouping)</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Timezone</label>
                <select
                  value={form.timezone}
                  onChange={(e) => setForm({ ...form, timezone: e.target.value })}
                  className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
                >
                  <option value="Asia/Kolkata (IST)">Asia/Kolkata (IST)</option>
                </select>
              </div>
            </div>

            <div className="space-y-2.5 pt-2 text-xs">
              {[
                {
                  key: 'leadAutoAssignRoundRobin',
                  label: 'Round-robin lead assignment for new enquiries',
                },
                {
                  key: 'notifyOnNewLead',
                  label: 'Notify assigned advisor on new lead arrival',
                },
                {
                  key: 'notifyOnVisitReminder',
                  label: 'Send site visit reminder notifications',
                },
                {
                  key: 'notifyOnOverduePayment',
                  label: 'Flag overdue payment installments on dashboard',
                },
                {
                  key: 'twoFactorRequiredForAdmins',
                  label: 'Require two-factor verification policy for Admin roles (policy setting)',
                },
              ].map((item) => (
                <label key={item.key} className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={!!form[item.key]}
                    onChange={(e) => setForm({ ...form, [item.key]: e.target.checked })}
                    className="h-4 w-4 rounded accent-[#078C91]"
                  />
                  <span className="text-[#172B45]">{item.label}</span>
                </label>
              ))}
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#078C91] px-4 py-2 text-xs font-semibold text-white hover:bg-[#06757a]"
              >
                <Save className="h-4 w-4" />
                Save Preferences
              </button>
            </div>
          </div>
        </div>

        {/* Configurations Reference */}
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-xl border border-[#E7ECF2] bg-white p-5 space-y-3">
            <h3 className="font-display text-sm font-semibold text-[#172B45]">
              Configured Pipeline Stages
            </h3>
            <div className="space-y-2">
              {DEAL_STAGES.map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between rounded-lg border border-[#E7ECF2] px-3 py-2 text-xs"
                >
                  <span className="flex items-center gap-2 font-medium text-[#172B45]">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: s.color }} />
                    {s.label}
                  </span>
                  <span className="text-[#758397]">{s.probability}% prob</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-[#E7ECF2] bg-white p-5 space-y-3">
            <h3 className="font-display text-sm font-semibold text-[#172B45]">
              Lead Sources & Property Categories
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {LEAD_SOURCES.map((s) => (
                <span
                  key={s.id}
                  className="rounded-md border border-[#E7ECF2] bg-[#F5F7FA] px-2.5 py-1 text-[11px] font-medium text-[#102B46]"
                >
                  {s.name}
                </span>
              ))}
            </div>
            <div className="border-t border-[#E7ECF2] pt-3 flex flex-wrap gap-1.5">
              {PROPERTY_TYPES.map((t) => (
                <span
                  key={t}
                  className="rounded-md border border-[#078C91]/20 bg-[#078C91]/[0.06] px-2.5 py-1 text-[11px] font-medium text-[#078C91]"
                >
                  {t}
                </span>
              ))}
            </div>
          </div>
        </div>
      </form>

      <ConfirmDialog
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={() => {
          resetDemoData();
          setForm(settings);
        }}
        title="Reset Workspace Data"
        message="This restores all leads, properties, deals, bookings, payments, and roles back to default records."
        confirmLabel="Reset Data"
      />
    </div>
  );
}
