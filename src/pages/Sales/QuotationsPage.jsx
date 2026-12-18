import React, { useMemo, useState } from 'react';
import { CheckCircle2, Download, Eye, Plus, Search, Send } from 'lucide-react';
import toast from 'react-hot-toast';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/common/DataTable';
import RowActionsMenu from '../../components/common/RowActionsMenu';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import AccessRestricted from '../../components/common/AccessRestricted';
import { useCRM } from '../../context/CRMContext';
import { formatDate, formatINR, formatINRCompact } from '../../utils/formatters';

function calcTotal(q) {
  const sub =
    (Number(q.basePrice) || 0) +
    (Number(q.floorRise) || 0) +
    (Number(q.amenitiesCharge) || 0);
  return Math.round(sub * (1 + (Number(q.gstRate) || 0) / 100));
}

export default function QuotationsPage() {
  const { quotations = [], contacts, properties, can, createQuotation, updateQuotation } = useCRM();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [previewQuote, setPreviewQuote] = useState(null);

  const [form, setForm] = useState({
    contactId: contacts[0]?.id || '',
    propertyId: properties[0]?.id || '',
    basePrice: 12000000,
    floorRise: 300000,
    amenitiesCharge: 400000,
    gstRate: 5,
    validUntil: '2027-02-15',
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return quotations.filter((qt) => {
      const c = contacts.find((x) => x.id === qt.contactId);
      const p = properties.find((x) => x.id === qt.propertyId);
      const matchQ =
        !q ||
        qt.code.toLowerCase().includes(q) ||
        c?.name.toLowerCase().includes(q) ||
        p?.title.toLowerCase().includes(q);
      const matchS = statusFilter === 'All' || qt.status === statusFilter;
      return matchQ && matchS;
    });
  }, [quotations, contacts, properties, query, statusFilter]);

  if (!can('deals', 'view')) {
    return <AccessRestricted />;
  }

  const handleCreate = (e) => {
    e.preventDefault();
    createQuotation({
      ...form,
      basePrice: Number(form.basePrice) || 0,
      floorRise: Number(form.floorRise) || 0,
      amenitiesCharge: Number(form.amenitiesCharge) || 0,
      gstRate: Number(form.gstRate) || 0,
    });
    setModalOpen(false);
  };

  const downloadQuote = (qt) => {
    const c = contacts.find((x) => x.id === qt.contactId);
    const p = properties.find((x) => x.id === qt.propertyId);
    const text = [
      `SkyVista CRM - Cost Sheet ${qt.code}`,
      `Customer: ${c?.name || '-'}`,
      `Property: ${p?.title || '-'}`,
      `Base Price: ${formatINR(qt.basePrice)}`,
      `Floor Rise: ${formatINR(qt.floorRise)}`,
      `Amenities: ${formatINR(qt.amenitiesCharge)}`,
      `GST (${qt.gstRate}%): Included`,
      `All-in Total: ${formatINR(calcTotal(qt))}`,
      `Valid Until: ${formatDate(qt.validUntil)}`,
    ].join('\n');
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${qt.code}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Downloaded ${qt.code}`);
  };

  const columns = [
    {
      key: 'code',
      label: 'Quote #',
      sortable: true,
      render: (row) => <span className="font-semibold text-ink">{row.code}</span>,
    },
    {
      key: 'contactId',
      label: 'Buyer',
      render: (row) => contacts.find((c) => c.id === row.contactId)?.name || '-',
    },
    {
      key: 'propertyId',
      label: 'Property',
      render: (row) => properties.find((p) => p.id === row.propertyId)?.title || '-',
    },
    {
      key: 'total',
      label: 'All-in Value',
      align: 'right',
      render: (row) => (
        <span className="font-semibold text-navy-900">{formatINRCompact(calcTotal(row))}</span>
      ),
    },
    {
      key: 'validUntil',
      label: 'Valid Until',
      render: (row) => <span className="text-xs text-muted">{formatDate(row.validUntil)}</span>,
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
        <RowActionsMenu
          actions={[
            {
              label: 'Preview cost sheet',
              icon: Eye,
              variant: 'teal',
              onClick: () => setPreviewQuote(row),
            },
            {
              label: 'Download',
              icon: Download,
              onClick: () => downloadQuote(row),
            },
            can('deals', 'edit') &&
              row.status === 'Draft' && {
                label: 'Mark Sent',
                icon: Send,
                onClick: () => updateQuotation(row.id, { status: 'Sent' }),
              },
            can('deals', 'edit') &&
              row.status !== 'Approved' && {
                label: 'Mark Approved',
                icon: CheckCircle2,
                variant: 'success',
                onClick: () => updateQuotation(row.id, { status: 'Approved' }),
              },
          ]}
        />
      ),
    },
  ];

  const liveTotal = calcTotal(form);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Cost Sheets & Quotes"
        actions={
          can('deals', 'create') && (
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700"
            >
              <Plus className="h-4 w-4" />
              Create Quote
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
            placeholder="Search quote code, buyer, or property..."
            className="h-9 w-full rounded-lg border border-edge bg-canvas/60 pl-9 pr-3 text-xs focus:border-teal-600 focus:bg-surface focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-9 rounded-lg border border-edge bg-canvas/60 px-3 text-xs font-medium"
        >
          <option value="All">All Statuses</option>
          {['Draft', 'Sent', 'Approved', 'Expired'].map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <DataTable data={filtered} columns={columns} />

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create Cost Sheet">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold">Buyer</label>
              <select
                value={form.contactId}
                onChange={(e) => setForm({ ...form, contactId: e.target.value })}
                className="h-9 w-full rounded-lg border border-edge px-3 text-sm"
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
                onChange={(e) => setForm({ ...form, propertyId: e.target.value })}
                className="h-9 w-full rounded-lg border border-edge px-3 text-sm"
              >
                {properties.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Base Price (INR)</label>
              <input
                type="number"
                value={form.basePrice}
                onChange={(e) => setForm({ ...form, basePrice: e.target.value })}
                className="h-9 w-full rounded-lg border border-edge px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Floor Rise (INR)</label>
              <input
                type="number"
                value={form.floorRise}
                onChange={(e) => setForm({ ...form, floorRise: e.target.value })}
                className="h-9 w-full rounded-lg border border-edge px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Amenities (INR)</label>
              <input
                type="number"
                value={form.amenitiesCharge}
                onChange={(e) => setForm({ ...form, amenitiesCharge: e.target.value })}
                className="h-9 w-full rounded-lg border border-edge px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">GST (%)</label>
              <input
                type="number"
                value={form.gstRate}
                onChange={(e) => setForm({ ...form, gstRate: e.target.value })}
                className="h-9 w-full rounded-lg border border-edge px-3 text-sm"
              />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-lg bg-canvas px-4 py-3 text-xs">
            <span className="font-semibold text-muted">All-in Total</span>
            <span className="font-display text-base font-bold text-navy-900 tabular-nums">
              {formatINR(liveTotal)}
            </span>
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
              Save Quote
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={!!previewQuote}
        onClose={() => setPreviewQuote(null)}
        title={previewQuote?.code || 'Cost Sheet'}
      >
        {previewQuote && (
          <div className="space-y-3 text-xs">
            <div className="rounded-xl border border-edge bg-canvas p-4 space-y-2">
              <div className="flex justify-between">
                <span className="text-muted">Base Price</span>
                <span className="font-semibold tabular-nums">{formatINR(previewQuote.basePrice)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Floor Rise</span>
                <span className="font-semibold tabular-nums">{formatINR(previewQuote.floorRise)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Amenities &amp; Club</span>
                <span className="font-semibold tabular-nums">
                  {formatINR(previewQuote.amenitiesCharge)}
                </span>
              </div>
              <div className="flex justify-between border-t border-edge pt-2 font-bold text-navy-900">
                <span>All-in Total ({previewQuote.gstRate}% GST)</span>
                <span className="tabular-nums">{formatINR(calcTotal(previewQuote))}</span>
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => downloadQuote(previewQuote)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white"
              >
                <Download className="h-3.5 w-3.5" />
                Download
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
