import React, { useMemo, useState } from 'react';
import { CheckCircle2, KeyRound, Plus, Search, ShieldCheck } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/common/DataTable';
import RowActionsMenu from '../../components/common/RowActionsMenu';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import AccessRestricted from '../../components/common/AccessRestricted';
import { useCRM } from '../../context/CRMContext';
import { formatDate } from '../../utils/formatters';

export default function HandoverPage() {
  const { handovers = [], bookings, contacts, properties, can, createHandover, updateHandover } =
    useCRM();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    bookingId: bookings[0]?.id || '',
    handoverDate: '2027-02-28',
    snagItemsOpen: 0,
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return handovers.filter((ho) => {
      const c = contacts.find((x) => x.id === ho.contactId);
      const p = properties.find((x) => x.id === ho.propertyId);
      const matchQ =
        !q ||
        ho.code.toLowerCase().includes(q) ||
        (c?.name || '').toLowerCase().includes(q) ||
        (p?.title || '').toLowerCase().includes(q);
      const matchS = statusFilter === 'All' || ho.status === statusFilter;
      return matchQ && matchS;
    });
  }, [handovers, contacts, properties, query, statusFilter]);

  if (!can('properties', 'view')) {
    return <AccessRestricted />;
  }

  const handleCreate = (e) => {
    e.preventDefault();
    const bk = bookings.find((b) => b.id === form.bookingId);
    createHandover({
      bookingId: form.bookingId,
      contactId: bk?.contactId || '',
      propertyId: bk?.propertyId || '',
      handoverDate: form.handoverDate,
      snagItemsOpen: Number(form.snagItemsOpen) || 0,
    });
    setModalOpen(false);
  };

  const columns = [
    {
      key: 'code',
      label: 'Handover #',
      sortable: true,
      render: (row) => <span className="font-semibold text-ink">{row.code}</span>,
    },
    {
      key: 'contactId',
      label: 'Owner / Buyer',
      render: (row) => contacts.find((c) => c.id === row.contactId)?.name || '-',
    },
    {
      key: 'propertyId',
      label: 'Property',
      render: (row) => properties.find((p) => p.id === row.propertyId)?.title || '-',
    },
    {
      key: 'snagItemsOpen',
      label: 'Open Snags',
      align: 'right',
      render: (row) => (
        <span className="font-semibold text-ink tabular-nums">{row.snagItemsOpen}</span>
      ),
    },
    {
      key: 'handoverDate',
      label: 'Target Date',
      render: (row) => <span className="text-xs text-muted">{formatDate(row.handoverDate)}</span>,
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
      render: (row) =>
        can('properties', 'edit') && (
          <RowActionsMenu
            actions={[
              row.snagItemsOpen > 0 && {
                label: 'Clear Snags',
                icon: CheckCircle2,
                variant: 'teal',
                onClick: () => updateHandover(row.id, { snagItemsOpen: 0 }),
              },
              row.status !== 'NOC Ready' &&
                row.status !== 'Keys Handed Over' && {
                  label: 'Mark NOC Ready',
                  icon: ShieldCheck,
                  onClick: () =>
                    updateHandover(row.id, { nocCleared: true, status: 'NOC Ready' }),
                },
              row.status !== 'Keys Handed Over' && {
                label: 'Handover Keys',
                icon: KeyRound,
                variant: 'success',
                onClick: () =>
                  updateHandover(row.id, {
                    snagItemsOpen: 0,
                    nocCleared: true,
                    status: 'Keys Handed Over',
                  }),
              },
            ]}
          />
        ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Possession & Handover"
        actions={
          can('properties', 'create') && (
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700"
            >
              <Plus className="h-4 w-4" />
              Schedule Handover
            </button>
          )
        }
      />

      <div className="flex flex-col gap-3 rounded-xl border border-edge bg-surface p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search handover, buyer, or property..."
            className="h-9 w-full rounded-lg border border-edge bg-canvas/60 pl-9 pr-3 text-xs focus:border-teal-600 focus:bg-surface focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-9 rounded-lg border border-edge bg-canvas/60 px-3 text-xs font-medium"
        >
          <option value="All">All Statuses</option>
          {['Snagging', 'NOC Ready', 'Keys Handed Over'].map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <DataTable data={filtered} columns={columns} />

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Schedule Handover">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold">Booking</label>
            <select
              value={form.bookingId}
              onChange={(e) => setForm({ ...form, bookingId: e.target.value })}
              className="h-9 w-full rounded-lg border border-edge px-3 text-sm"
            >
              {bookings.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.code}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold">Handover Date</label>
              <input
                type="date"
                value={form.handoverDate}
                onChange={(e) => setForm({ ...form, handoverDate: e.target.value })}
                className="h-9 w-full rounded-lg border border-edge px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Open Snags</label>
              <input
                type="number"
                min={0}
                value={form.snagItemsOpen}
                onChange={(e) => setForm({ ...form, snagItemsOpen: e.target.value })}
                className="h-9 w-full rounded-lg border border-edge px-3 text-sm"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-lg border border-edge px-4 py-2 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white"
            >
              Save Handover
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
