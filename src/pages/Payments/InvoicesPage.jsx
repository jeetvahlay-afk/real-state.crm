import React, { useMemo, useState } from 'react';
import { Download, Eye, Plus, Receipt, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/common/DataTable';
import RowActionsMenu from '../../components/common/RowActionsMenu';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import AccessRestricted from '../../components/common/AccessRestricted';
import { useCRM } from '../../context/CRMContext';
import { PAYMENT_METHODS, PAYMENT_STATUSES } from '../../constants/crmConfig';
import { formatDate, formatINR } from '../../utils/formatters';

export default function InvoicesPage() {
  const { payments, bookings, contacts, properties, settings, can, createPaymentInvoice } =
    useCRM();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [createOpen, setCreateOpen] = useState(false);
  const [previewInv, setPreviewInv] = useState(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return payments.filter((p) => {
      const c = contacts.find((x) => x.id === p.contactId);
      const matchQ =
        !q ||
        p.invoiceNumber.toLowerCase().includes(q) ||
        (c?.name || '').toLowerCase().includes(q) ||
        p.type.toLowerCase().includes(q);
      const matchS = statusFilter === 'All' || p.status === statusFilter;
      return matchQ && matchS;
    });
  }, [payments, contacts, query, statusFilter]);

  const [form, setForm] = useState({
    bookingId: bookings[0]?.id || '',
    type: 'Construction Milestone Demand',
    expectedAmount: 1500000,
    dueDate: '2026-12-30',
    method: PAYMENT_METHODS[0],
  });

  if (!can('finance', 'view')) {
    return <AccessRestricted moduleName="Invoices" />;
  }

  const handleCreate = (e) => {
    e.preventDefault();
    const bk = bookings.find((b) => b.id === form.bookingId);
    createPaymentInvoice({
      bookingId: form.bookingId,
      contactId: bk?.contactId || contacts[0]?.id,
      amount: 0,
      expectedAmount: Number(form.expectedAmount) || 0,
      type: form.type,
      method: form.method,
      reference: 'PENDING',
      dueDate: form.dueDate,
      status: 'Pending',
      notes: 'Generated from Invoices workspace.',
    });
    setCreateOpen(false);
  };

  const downloadInvoiceText = (inv) => {
    const contact = contacts.find((c) => c.id === inv.contactId);
    const bk = bookings.find((b) => b.id === inv.bookingId);
    const prop = properties.find((p) => p.id === bk?.propertyId);

    const content = [
      `${settings.companyName} (${settings.legalName})`,
      `INVOICE / PAYMENT RECEIPT`,
      `-------------------------------------------------------`,
      `Invoice No: ${inv.invoiceNumber}`,
      `Date Due:   ${formatDate(inv.dueDate)}`,
      `Status:     ${inv.status}`,
      `Customer:   ${contact?.name || 'Customer'} (${contact?.phone || ''})`,
      `Booking:    ${bk?.code || '-'} | Property: ${prop?.title || '-'}`,
      `Line Item:  ${inv.type}`,
      `Expected:   ${formatINR(inv.expectedAmount)}`,
      `Received:   ${formatINR(inv.amount)}`,
      `Balance:    ${formatINR(Math.max(0, inv.expectedAmount - inv.amount))}`,
      `Reference:  ${inv.reference}`,
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${inv.invoiceNumber}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Downloaded ${inv.invoiceNumber}`);
  };

  const columns = [
    {
      key: 'invoiceNumber',
      label: 'Invoice #',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-2">
          <Receipt className="h-4 w-4 text-teal-600" />
          <span className="font-semibold text-ink">{row.invoiceNumber}</span>
        </div>
      ),
    },
    {
      key: 'contactId',
      label: 'Billed To',
      render: (row) => contacts.find((c) => c.id === row.contactId)?.name || '-',
    },
    { key: 'type', label: 'Description' },
    {
      key: 'expectedAmount',
      label: 'Amount',
      align: 'right',
      sortable: true,
      render: (row) => <span className="font-semibold">{formatINR(row.expectedAmount)}</span>,
    },
    {
      key: 'dueDate',
      label: 'Due Date',
      render: (row) => <span className="text-xs text-muted">{formatDate(row.dueDate)}</span>,
    },
    {
      key: 'status',
      label: 'Status',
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
              label: 'Preview Invoice',
              icon: Eye,
              variant: 'teal',
              onClick: () => setPreviewInv(row),
            },
            {
              label: 'Download Invoice',
              icon: Download,
              onClick: () => downloadInvoiceText(row),
            },
          ]}
        />
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Invoices"
        badge={`${payments.length} invoices`}
        actions={
          can('finance', 'create') && (
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700"
            >
              <Plus className="h-4 w-4" />
              Generate Invoice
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
            placeholder="Search invoice #, customer, or description..."
            className="h-9 w-full rounded-lg border border-edge bg-canvas/60 pl-9 pr-3 text-xs focus:border-teal-600 focus:bg-surface focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-9 rounded-lg border border-edge bg-canvas/60 px-3 text-xs font-medium"
        >
          <option value="All">All Statuses</option>
          {PAYMENT_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <DataTable data={filtered} columns={columns} />

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Generate Invoice">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold">Booking Reference</label>
            <select
              value={form.bookingId}
              onChange={(e) => setForm({ ...form, bookingId: e.target.value })}
              className="h-9 w-full rounded-lg border border-edge px-3 text-sm"
            >
              {bookings.map((b) => {
                const c = contacts.find((x) => x.id === b.contactId);
                return (
                  <option key={b.id} value={b.id}>
                    {b.code} - {c?.name}
                  </option>
                );
              })}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Line Item Description</label>
            <input
              required
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              className="h-9 w-full rounded-lg border border-edge px-3 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold">Amount (INR)</label>
              <input
                type="number"
                required
                value={form.expectedAmount}
                onChange={(e) => setForm({ ...form, expectedAmount: e.target.value })}
                className="h-9 w-full rounded-lg border border-edge px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Due Date</label>
              <input
                type="date"
                required
                value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                className="h-9 w-full rounded-lg border border-edge px-3 text-sm"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="rounded-lg border border-edge px-4 py-2 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white"
            >
              Create Invoice
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={!!previewInv}
        onClose={() => setPreviewInv(null)}
        title={`Invoice Preview: ${previewInv?.invoiceNumber || ''}`}
      >
        {previewInv && (
          <div className="space-y-4 text-xs">
            <div className="rounded-xl border border-edge bg-white p-5 space-y-4">
              <div className="flex items-start justify-between border-b border-edge pb-3">
                <div>
                  <div className="font-display text-base font-bold text-navy-900">
                    {settings.legalName}
                  </div>
                  <div className="text-[11px] text-muted">{settings.address}</div>
                </div>
                <StatusBadge status={previewInv.status} />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="text-muted">Billed To</div>
                  <div className="font-semibold text-ink">
                    {contacts.find((c) => c.id === previewInv.contactId)?.name}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-muted">Due Date</div>
                  <div className="font-semibold text-ink">
                    {formatDate(previewInv.dueDate)}
                  </div>
                </div>
              </div>

              <div className="rounded-lg bg-canvas p-3 flex items-center justify-between">
                <span className="font-medium text-ink">{previewInv.type}</span>
                <span className="font-display text-sm font-bold text-navy-900">
                  {formatINR(previewInv.expectedAmount)}
                </span>
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => downloadInvoiceText(previewInv)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white"
              >
                <Download className="h-3.5 w-3.5" />
                Download Invoice
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
