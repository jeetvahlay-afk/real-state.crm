import React, { useMemo, useState } from 'react';
import { Banknote, CheckCircle2, Plus, Search } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/common/DataTable';
import RowActionsMenu from '../../components/common/RowActionsMenu';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import AccessRestricted from '../../components/common/AccessRestricted';
import { useCRM } from '../../context/CRMContext';
import { formatINRCompact } from '../../utils/formatters';

export default function LoansPage() {
  const { loans = [], bookings, contacts, can, createLoan, updateLoan } = useCRM();

  const [query, setQuery] = useState('');
  const [bankFilter, setBankFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    bookingId: bookings[0]?.id || '',
    bank: 'HDFC Bank',
    loanAmount: 10000000,
    interestRate: 8.5,
    sanctionRef: '',
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return loans.filter((ln) => {
      const c = contacts.find((x) => x.id === ln.contactId);
      const matchQ =
        !q ||
        ln.code.toLowerCase().includes(q) ||
        ln.bank.toLowerCase().includes(q) ||
        (c?.name || '').toLowerCase().includes(q);
      const matchB = bankFilter === 'All' || ln.bank === bankFilter;
      const matchS = statusFilter === 'All' || ln.status === statusFilter;
      return matchQ && matchB && matchS;
    });
  }, [loans, contacts, query, bankFilter, statusFilter]);

  if (!can('finance', 'view')) {
    return <AccessRestricted />;
  }

  const handleCreate = (e) => {
    e.preventDefault();
    const bk = bookings.find((b) => b.id === form.bookingId);
    createLoan({
      ...form,
      contactId: bk?.contactId || contacts[0]?.id || '',
      loanAmount: Number(form.loanAmount) || 0,
      interestRate: Number(form.interestRate) || 8.5,
      sanctionRef: form.sanctionRef || `REF/${Date.now().toString().slice(-5)}`,
    });
    setModalOpen(false);
  };

  const columns = [
    {
      key: 'code',
      label: 'Loan #',
      sortable: true,
      render: (row) => <span className="font-semibold text-ink">{row.code}</span>,
    },
    {
      key: 'contactId',
      label: 'Applicant',
      render: (row) => contacts.find((c) => c.id === row.contactId)?.name || '-',
    },
    { key: 'bank', label: 'Bank', sortable: true },
    {
      key: 'loanAmount',
      label: 'Sanction Amount',
      align: 'right',
      sortable: true,
      render: (row) => (
        <span className="font-semibold text-navy-900">{formatINRCompact(row.loanAmount)}</span>
      ),
    },
    {
      key: 'interestRate',
      label: 'ROI',
      align: 'right',
      render: (row) => <span className="text-xs font-medium text-teal-600">{row.interestRate}%</span>,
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
        can('finance', 'edit') && (
          <RowActionsMenu
            actions={[
              row.status === 'Applied' && {
                label: 'Mark Sanctioned',
                icon: CheckCircle2,
                variant: 'teal',
                onClick: () => updateLoan(row.id, { status: 'Sanctioned' }),
              },
              row.status !== 'Disbursed' && {
                label: 'Mark Disbursed',
                icon: Banknote,
                variant: 'success',
                onClick: () => updateLoan(row.id, { status: 'Disbursed' }),
              },
            ]}
          />
        ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Home Loans"
        actions={
          can('finance', 'create') && (
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700"
            >
              <Plus className="h-4 w-4" />
              Add Loan Case
            </button>
          )
        }
      />

      <div className="grid grid-cols-1 gap-3 rounded-xl border border-edge bg-surface p-4 sm:grid-cols-4">
        <div className="relative sm:col-span-2">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search loan code, applicant, or bank..."
            className="h-9 w-full rounded-lg border border-edge bg-canvas/60 pl-9 pr-3 text-xs focus:border-teal-600 focus:bg-surface focus:outline-none"
          />
        </div>
        <select
          value={bankFilter}
          onChange={(e) => setBankFilter(e.target.value)}
          className="h-9 rounded-lg border border-edge bg-canvas/60 px-3 text-xs font-medium"
        >
          <option value="All">All Banks</option>
          {['HDFC Bank', 'SBI Home Loans', 'ICICI Bank', 'Axis Bank', 'Kotak Mahindra'].map(
            (b) => (
              <option key={b} value={b}>
                {b}
              </option>
            )
          )}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-9 rounded-lg border border-edge bg-canvas/60 px-3 text-xs font-medium"
        >
          <option value="All">All Statuses</option>
          {['Applied', 'Sanctioned', 'Disbursed'].map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <DataTable data={filtered} columns={columns} />

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add Home Loan">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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
            <div>
              <label className="mb-1 block text-xs font-semibold">Bank</label>
              <select
                value={form.bank}
                onChange={(e) => setForm({ ...form, bank: e.target.value })}
                className="h-9 w-full rounded-lg border border-edge px-3 text-sm"
              >
                {['HDFC Bank', 'SBI Home Loans', 'ICICI Bank', 'Axis Bank', 'Kotak Mahindra'].map(
                  (b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  )
                )}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Loan Amount (INR)</label>
              <input
                type="number"
                value={form.loanAmount}
                onChange={(e) => setForm({ ...form, loanAmount: e.target.value })}
                className="h-9 w-full rounded-lg border border-edge px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Interest Rate (%)</label>
              <input
                type="number"
                step="0.05"
                value={form.interestRate}
                onChange={(e) => setForm({ ...form, interestRate: e.target.value })}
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
              Save Loan
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
