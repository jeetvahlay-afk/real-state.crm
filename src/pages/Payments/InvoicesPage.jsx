import React, { useState } from 'react';
import { Download, Eye, Plus, Receipt } from 'lucide-react';
import toast from 'react-hot-toast';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import AccessRestricted from '../../components/common/AccessRestricted';
import { useCRM } from '../../context/CRMContext';
import { PAYMENT_METHODS } from '../../constants/crmConfig';
import { formatDate, formatINR } from '../../utils/formatters';

export default function InvoicesPage() {
  const { payments, bookings, contacts, properties, settings, can, createPaymentInvoice } =
    useCRM();

  const [createOpen, setCreateOpen] = useState(false);
  const [previewInv, setPreviewInv] = useState(null);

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
      `Booking:    ${bk?.code || '—'} | Property: ${prop?.title || '—'}`,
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
          <Receipt className="h-4 w-4 text-[#078C91]" />
          <span className="font-semibold text-[#172B45]">{row.invoiceNumber}</span>
        </div>
      ),
    },
    {
      key: 'contactId',
      label: 'Billed To',
      render: (row) => contacts.find((c) => c.id === row.contactId)?.name || '—',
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
      render: (row) => <span className="text-xs text-[#758397]">{formatDate(row.dueDate)}</span>,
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
        <div className="flex items-center justify-end gap-1">
          <button
            type="button"
            title="Preview Invoice"
            onClick={() => setPreviewInv(row)}
            className="rounded-md p-1.5 text-[#758397] hover:bg-[#F5F7FA] hover:text-[#078C91]"
          >
            <Eye className="h-4 w-4" />
          </button>
          <button
            type="button"
            title="Download Invoice"
            onClick={() => downloadInvoiceText(row)}
            className="rounded-md p-1.5 text-[#758397] hover:bg-[#F5F7FA] hover:text-[#172B45]"
          >
            <Download className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Invoices & Demand Notes"
        breadcrumbs={[{ label: 'Financial Management', to: '/dashboard' }, { label: 'Invoices' }]}
        actions={
          can('finance', 'create') && (
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#078C91] px-4 py-2 text-xs font-semibold text-white hover:bg-[#06757a]"
            >
              <Plus className="h-4 w-4" />
              Generate Invoice
            </button>
          )
        }
      />

      <DataTable data={payments} columns={columns} />

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Generate Invoice">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold">Booking Reference</label>
            <select
              value={form.bookingId}
              onChange={(e) => setForm({ ...form, bookingId: e.target.value })}
              className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
            >
              {bookings.map((b) => {
                const c = contacts.find((x) => x.id === b.contactId);
                return (
                  <option key={b.id} value={b.id}>
                    {b.code} — {c?.name}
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
              className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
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
                className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Due Date</label>
              <input
                type="date"
                required
                value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="rounded-lg border border-[#E7ECF2] px-4 py-2 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#078C91] px-4 py-2 text-xs font-semibold text-white"
            >
              Create Invoice
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={!!previewInv}
        onClose={() => setPreviewInv(null)}
        title={`Invoice Preview — ${previewInv?.invoiceNumber || ''}`}
      >
        {previewInv && (
          <div className="space-y-4 text-xs">
            <div className="rounded-xl border border-[#E7ECF2] bg-white p-5 space-y-4">
              <div className="flex items-start justify-between border-b border-[#E7ECF2] pb-3">
                <div>
                  <div className="font-display text-base font-bold text-[#102B46]">
                    {settings.legalName}
                  </div>
                  <div className="text-[11px] text-[#758397]">{settings.address}</div>
                </div>
                <StatusBadge status={previewInv.status} />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="text-[#758397]">Billed To</div>
                  <div className="font-semibold text-[#172B45]">
                    {contacts.find((c) => c.id === previewInv.contactId)?.name}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[#758397]">Due Date</div>
                  <div className="font-semibold text-[#172B45]">
                    {formatDate(previewInv.dueDate)}
                  </div>
                </div>
              </div>

              <div className="rounded-lg bg-[#F5F7FA] p-3 flex items-center justify-between">
                <span className="font-medium text-[#172B45]">{previewInv.type}</span>
                <span className="font-display text-sm font-bold text-[#102B46]">
                  {formatINR(previewInv.expectedAmount)}
                </span>
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => downloadInvoiceText(previewInv)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#078C91] px-4 py-2 text-xs font-semibold text-white"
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
