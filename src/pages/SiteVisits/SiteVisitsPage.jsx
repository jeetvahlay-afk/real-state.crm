import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Calendar, CheckCircle, Clock, MapPin, Plus, Search, XCircle } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import AccessRestricted from '../../components/common/AccessRestricted';
import { useCRM } from '../../context/CRMContext';
import { SITE_VISIT_STATUSES } from '../../constants/crmConfig';
import { formatDateTime } from '../../utils/formatters';

export default function SiteVisitsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    siteVisits,
    contacts,
    properties,
    users,
    can,
    createSiteVisit,
    updateSiteVisit,
  } = useCRM();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [feedbackModal, setFeedbackModal] = useState(null);
  const [feedbackText, setFeedbackText] = useState('');
  const [rescheduleModal, setRescheduleModal] = useState(null);
  const [newSchedule, setNewSchedule] = useState('');

  const [form, setForm] = useState({
    title: '',
    contactId: contacts[0]?.id || '',
    propertyId: properties[0]?.id || '',
    agentId: users[2]?.id || users[0]?.id || '',
    scheduledAt: '2026-12-20T11:00',
    location: 'Ahmedabad',
    notes: '',
  });

  useEffect(() => {
    if (searchParams.get('create') === '1') {
      setModalOpen(true);
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return siteVisits.filter((v) => {
      if (statusFilter !== 'All' && v.status !== statusFilter) return false;
      if (!q) return true;
      return (
        v.title.toLowerCase().includes(q) ||
        v.code.toLowerCase().includes(q) ||
        v.location.toLowerCase().includes(q)
      );
    });
  }, [siteVisits, query, statusFilter]);

  if (!can('visits', 'view')) {
    return <AccessRestricted moduleName="Site Visits" />;
  }

  const handleCreate = (e) => {
    e.preventDefault();
    const prop = properties.find((p) => p.id === form.propertyId);
    const contact = contacts.find((c) => c.id === form.contactId);
    createSiteVisit({
      ...form,
      title: form.title.trim() || `Site Visit – ${prop?.title || contact?.name}`,
      location: form.location || `${prop?.locality}, ${prop?.city}`,
    });
    setModalOpen(false);
    setForm((f) => ({ ...f, title: '', notes: '' }));
  };

  const columns = [
    {
      key: 'title',
      label: 'Site Visit / Meeting',
      sortable: true,
      render: (row) => (
        <div>
          <div className="font-semibold text-[#172B45]">{row.title}</div>
          <div className="text-[11px] text-[#758397]">{row.code}</div>
        </div>
      ),
    },
    {
      key: 'contactId',
      label: 'Customer',
      render: (row) => {
        const c = contacts.find((x) => x.id === row.contactId);
        return <span className="text-xs font-medium text-[#172B45]">{c?.name || '—'}</span>;
      },
    },
    {
      key: 'propertyId',
      label: 'Property & Location',
      render: (row) => {
        const p = properties.find((x) => x.id === row.propertyId);
        return (
          <div>
            <div className="text-xs font-medium text-[#172B45]">{p?.title || '—'}</div>
            <div className="flex items-center gap-1 text-[11px] text-[#758397]">
              <MapPin className="h-3 w-3 text-[#078C91]" />
              {row.location}
            </div>
          </div>
        );
      },
    },
    {
      key: 'scheduledAt',
      label: 'Date & Time',
      sortable: true,
      render: (row) => (
        <span className="inline-flex items-center gap-1 text-xs text-[#172B45]">
          <Calendar className="h-3.5 w-3.5 text-[#078C91]" />
          {formatDateTime(row.scheduledAt)}
        </span>
      ),
    },
    {
      key: 'agentId',
      label: 'Advisor',
      render: (row) => {
        const a = users.find((u) => u.id === row.agentId);
        return <span className="text-xs text-[#172B45]">{a?.name || '—'}</span>;
      },
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (row) => (
        <div className="flex items-center justify-end gap-1">
          {row.status !== 'Completed' && row.status !== 'Cancelled' && (
            <>
              <button
                type="button"
                title="Complete & add feedback"
                onClick={() => {
                  setFeedbackModal(row);
                  setFeedbackText(row.feedback || '');
                }}
                className="rounded-md p-1.5 text-[#27A66A] hover:bg-[#27A66A]/10"
              >
                <CheckCircle className="h-4 w-4" />
              </button>
              <button
                type="button"
                title="Reschedule visit"
                onClick={() => {
                  setRescheduleModal(row);
                  setNewSchedule(row.scheduledAt.slice(0, 16));
                }}
                className="rounded-md p-1.5 text-[#F2A23A] hover:bg-[#F2A23A]/10"
              >
                <Clock className="h-4 w-4" />
              </button>
              <button
                type="button"
                title="Cancel visit"
                onClick={() => updateSiteVisit(row.id, { status: 'Cancelled' })}
                className="rounded-md p-1.5 text-[#E45B5B] hover:bg-[#E45B5B]/10"
              >
                <XCircle className="h-4 w-4" />
              </button>
            </>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Site Visit Management"
        breadcrumbs={[{ label: 'Property Operations', to: '/dashboard' }, { label: 'Site Visits' }]}
        actions={
          can('visits', 'create') && (
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#078C91] px-4 py-2 text-xs font-semibold text-white hover:bg-[#06757a]"
            >
              <Plus className="h-4 w-4" />
              Schedule Site Visit
            </button>
          )
        }
      />

      <div className="flex flex-col gap-3 rounded-xl border border-[#E7ECF2] bg-white p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#758397]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search visits by title, code, or location..."
            className="h-9 w-full rounded-lg border border-[#E7ECF2] bg-[#F5F7FA]/60 pl-9 pr-3 text-xs focus:border-[#078C91] focus:bg-white focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-9 rounded-lg border border-[#E7ECF2] px-3 text-xs"
        >
          <option value="All">All Statuses</option>
          {SITE_VISIT_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <DataTable data={filtered} columns={columns} />

      {/* Schedule Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Schedule Site Visit">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold">Visit Title</label>
            <input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g., Site Visit – Luxury Villa"
              className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
            />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold">Customer</label>
              <select
                value={form.contactId}
                onChange={(e) => setForm({ ...form, contactId: e.target.value })}
                className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
              >
                {contacts.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Property</label>
              <select
                value={form.propertyId}
                onChange={(e) => {
                  const p = properties.find((x) => x.id === e.target.value);
                  setForm({
                    ...form,
                    propertyId: e.target.value,
                    location: p ? `${p.locality}, ${p.city}` : form.location,
                  });
                }}
                className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
              >
                {properties.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title} ({p.city})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Assigned Advisor</label>
              <select
                value={form.agentId}
                onChange={(e) => setForm({ ...form, agentId: e.target.value })}
                className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
              >
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Date & Time *</label>
              <input
                type="datetime-local"
                required
                value={form.scheduledAt}
                onChange={(e) => setForm({ ...form, scheduledAt: e.target.value })}
                className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Notes</label>
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="w-full rounded-lg border border-[#E7ECF2] p-3 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-lg border border-[#E7ECF2] px-4 py-2 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#078C91] px-4 py-2 text-xs font-semibold text-white"
            >
              Confirm Schedule
            </button>
          </div>
        </form>
      </Modal>

      {/* Complete Visit + Feedback Modal */}
      <Modal
        open={!!feedbackModal}
        onClose={() => setFeedbackModal(null)}
        title="Complete Site Visit"
        subtitle={feedbackModal?.title}
        size="sm"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateSiteVisit(feedbackModal.id, {
              status: 'Completed',
              feedback: feedbackText.trim(),
            });
            setFeedbackModal(null);
          }}
          className="space-y-4"
        >
          <div>
            <label className="mb-1 block text-xs font-semibold">Customer Feedback</label>
            <textarea
              rows={3}
              required
              value={feedbackText}
              onChange={(e) => setFeedbackText(e.target.value)}
              placeholder="Capture buyer impressions, objections, or next steps..."
              className="w-full rounded-lg border border-[#E7ECF2] p-3 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setFeedbackModal(null)}
              className="rounded-lg border border-[#E7ECF2] px-3.5 py-2 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#27A66A] px-4 py-2 text-xs font-semibold text-white"
            >
              Mark Completed
            </button>
          </div>
        </form>
      </Modal>

      {/* Reschedule Modal */}
      <Modal
        open={!!rescheduleModal}
        onClose={() => setRescheduleModal(null)}
        title="Reschedule Visit"
        subtitle={rescheduleModal?.title}
        size="sm"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateSiteVisit(rescheduleModal.id, {
              status: 'Rescheduled',
              scheduledAt: newSchedule,
            });
            setRescheduleModal(null);
          }}
          className="space-y-4"
        >
          <div>
            <label className="mb-1 block text-xs font-semibold">New Date & Time</label>
            <input
              type="datetime-local"
              required
              value={newSchedule}
              onChange={(e) => setNewSchedule(e.target.value)}
              className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setRescheduleModal(null)}
              className="rounded-lg border border-[#E7ECF2] px-3.5 py-2 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#078C91] px-4 py-2 text-xs font-semibold text-white"
            >
              Save New Time
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
