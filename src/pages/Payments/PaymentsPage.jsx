import React, { useMemo, useState } from 'react';
import { CheckCircle2, CreditCard, Search } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import AccessRestricted from '../../components/common/AccessRestricted';
import { useCRM } from '../../context/CRMContext';
import { PAYMENT_METHODS, PAYMENT_STATUSES } from '../../constants/crmConfig';
import { formatDate, formatINR, formatINRCompact } from '../../utils/formatters';

export default function PaymentsPage() {
  const { payments, bookings, contacts, can, recordPayment } = useCRM();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [activePay, setActivePay] = useState(null);
  const [amountPaid, setAmountPaid] = useState('');
  const [method, setMethod] = useState(PAYMENT_METHODS[0]);
  const [reference, setReference] = useState('');

  const totals = useMemo(() => {
    const expected = payments.reduce((s, p) => s + (Number(p.expectedAmount) || 0), 0);
    const collected = payments.reduce((s, p) => s + (Number(p.amount) || 0), 0);
    const overdue = payments
      .filter((p) => p.status === 'Overdue')
      .reduce((s, p) => s + Math.max(0, (p.expectedAmount || 0) - (p.amount || 0)), 0);
    return {
      expected,
      collected,
      outstanding: Math.max(0, expected - collected),
      overdue,
    };
  }, [payments]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return payments.filter((p) => {
      if (statusFilter !== 'All' && p.status !== statusFilter) return false;
      if (!q) return true;
      const c = contacts.find((x) => x.id === p.contactId);
      return (
        p.invoiceNumber.toLowerCase().includes(q) ||
        p.type.toLowerCase().includes(q) ||
        (p.reference || '').toLowerCase().includes(q) ||
        (c?.name || '').toLowerCase().includes(q)
      );
    });
  }, [payments, contacts, query, statusFilter]);

  if (!can('finance', 'view')) {
    return <AccessRestricted moduleName="Payments" />;
  }

  const openReceiveModal = (row) => {
    setActivePay(row);
    setAmountPaid(String(row.expectedAmount));
    setMethod(row.method || PAYMENT_METHODS[0]);
    setReference(row.reference === 'PENDING' ? `UTR${Date.now().toString().slice(-8)}` : row.reference);
  };

  const handleRecord = (e) => {
    e.preventDefault();
    recordPayment(activePay.id, {
      amountPaid: Number(amountPaid) || 0,
      method,
      reference,
    });
    setActivePay(null);
  };

  const columns = [
    {
      key: 'invoiceNumber',
      label: 'Reference / Invoice',
      sortable: true,
      render: (row) => {
        const bk = bookings.find((b) => b.id === row.bookingId);
        return (
          <div>
            <div className="font-semibold text-[#172B45]">{row.invoiceNumber}</div>
            <div className="text-[11px] text-[#758397]">
              {bk?.code || 'Booking'} · {row.reference}
            </div>
          </div>
        );
      },
    },
    {
      key: 'contactId',
      label: 'Customer',
      render: (row) => {
        const c = contacts.find((x) => x.id === row.contactId);
        return <span className="font-medium text-[#172B45]">{c?.name || '—'}</span>;
      },
    },
    { key: 'type', label: 'Installment / Type', sortable: true },
    { key: 'method', label: 'Method' },
    {
      key: 'expectedAmount',
      label: 'Expected',
      align: 'right',
      sortable: true,
      render: (row) => <span>{formatINR(row.expectedAmount)}</span>,
    },
    {
      key: 'amount',
      label: 'Received',
      align: 'right',
      sortable: true,
      render: (row) => (
        <span className="font-semibold text-[#27A66A]">{formatINR(row.amount)}</span>
      ),
    },
    {
      key: 'dueDate',
      label: 'Due Date',
      sortable: true,
      render: (row) => <span className="text-xs text-[#758397]">{formatDate(row.dueDate)}</span>,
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
        row.status !== 'Paid' && can('finance', 'edit') ? (
          <button
            type="button"
            onClick={() => openReceiveModal(row)}
            className="inline-flex items-center gap-1 rounded-md border border-[#078C91]/30 bg-[#078C91]/10 px-2.5 py-1 text-[11px] font-semibold text-[#078C91] hover:bg-[#078C91] hover:text-white transition-colors"
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            Record Payment
          </button>
        ) : (
          <span className="text-[11px] text-[#758397]">Cleared</span>
        ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Payments & Collections"
        breadcrumbs={[{ label: 'Financial Management', to: '/dashboard' }, { label: 'Payments' }]}
      />

      {/* Financial Totals */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[#E7ECF2] bg-white p-4">
          <div className="text-xs font-medium text-[#758397]">Total Scheduled</div>
          <div className="mt-1.5 font-display text-2xl font-bold text-[#102B46] tabular-nums">
            {formatINRCompact(totals.expected)}
          </div>
          <div className="mt-0.5 text-[11px] text-[#758397]">{formatINR(totals.expected)}</div>
        </div>
        <div className="rounded-xl border border-[#E7ECF2] bg-white p-4">
          <div className="text-xs font-medium text-[#758397]">Collected</div>
          <div className="mt-1.5 font-display text-2xl font-bold text-[#27A66A] tabular-nums">
            {formatINRCompact(totals.collected)}
          </div>
          <div className="mt-0.5 text-[11px] text-[#758397]">{formatINR(totals.collected)}</div>
        </div>
        <div className="rounded-xl border border-[#E7ECF2] bg-white p-4">
          <div className="text-xs font-medium text-[#758397]">Outstanding Balance</div>
          <div className="mt-1.5 font-display text-2xl font-bold text-[#F2A23A] tabular-nums">
            {formatINRCompact(totals.outstanding)}
          </div>
          <div className="mt-0.5 text-[11px] text-[#758397]">{formatINR(totals.outstanding)}</div>
        </div>
        <div className="rounded-xl border border-[#E7ECF2] bg-white p-4">
          <div className="text-xs font-medium text-[#758397]">Overdue Tranches</div>
          <div className="mt-1.5 font-display text-2xl font-bold text-[#E45B5B] tabular-nums">
            {formatINRCompact(totals.overdue)}
          </div>
          <div className="mt-0.5 text-[11px] text-[#758397]">Requires customer follow-up</div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-xl border border-[#E7ECF2] bg-white p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#758397]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search invoice, customer, or UTR reference..."
            className="h-9 w-full rounded-lg border border-[#E7ECF2] bg-[#F5F7FA]/60 pl-9 pr-3 text-xs focus:border-[#078C91] focus:bg-white focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-9 rounded-lg border border-[#E7ECF2] px-3 text-xs"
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

      <Modal
        open={!!activePay}
        onClose={() => setActivePay(null)}
        title="Record Payment"
        subtitle={activePay?.invoiceNumber}
        size="sm"
      >
        <form onSubmit={handleRecord} className="space-y-4">
          <div className="flex items-center gap-2 rounded-lg bg-[#F5F7FA] p-3 text-xs text-[#172B45]">
            <CreditCard className="h-4 w-4 text-[#078C91]" />
            <span>
              Expected amount: <strong>{formatINR(activePay?.expectedAmount)}</strong>
            </span>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Amount Received (INR)</label>
            <input
              type="number"
              required
              value={amountPaid}
              onChange={(e) => setAmountPaid(e.target.value)}
              className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Payment Method</label>
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value)}
              className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
            >
              {PAYMENT_METHODS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Transaction Reference</label>
            <input
              required
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setActivePay(null)}
              className="rounded-lg border border-[#E7ECF2] px-3.5 py-2 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#078C91] px-4 py-2 text-xs font-semibold text-white"
            >
              Mark Received
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
