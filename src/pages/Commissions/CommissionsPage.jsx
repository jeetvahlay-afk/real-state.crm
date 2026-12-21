import React, { useMemo, useState } from 'react';
import { Check, CheckCircle2, Search } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/common/DataTable';
import RowActionsMenu from '../../components/common/RowActionsMenu';
import StatusBadge from '../../components/common/StatusBadge';
import AccessRestricted from '../../components/common/AccessRestricted';
import { useCRM } from '../../context/CRMContext';
import { formatDate, formatINR } from '../../utils/formatters';

export default function CommissionsPage() {
  const { commissions, bookings, can, updateCommission } = useCRM();
  const [query, setQuery] = useState('');
  const [approvalFilter, setApprovalFilter] = useState('All');
  const [payoutFilter, setPayoutFilter] = useState('All');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return commissions.filter((c) => {
      const bk = bookings.find((b) => b.id === c.bookingId);
      const matchQ =
        !q ||
        c.recipientName.toLowerCase().includes(q) ||
        (bk?.code || '').toLowerCase().includes(q);
      const matchA = approvalFilter === 'All' || c.approvalStatus === approvalFilter;
      const matchP = payoutFilter === 'All' || c.paymentStatus === payoutFilter;
      return matchQ && matchA && matchP;
    });
  }, [commissions, bookings, query, approvalFilter, payoutFilter]);

  if (!can('finance', 'view')) {
    return <AccessRestricted moduleName="Commissions" />;
  }

  const totalComm = commissions.reduce((s, c) => s + c.amount, 0);
  const paidComm = commissions
    .filter((c) => c.paymentStatus === 'Paid')
    .reduce((s, c) => s + c.amount, 0);

  const columns = [
    {
      key: 'recipientName',
      label: 'Recipient',
      sortable: true,
      render: (row) => (
        <div>
          <div className="font-semibold text-ink">{row.recipientName}</div>
          <div className="text-[11px] text-muted">{row.recipientType}</div>
        </div>
      ),
    },
    {
      key: 'bookingId',
      label: 'Booking Ref',
      render: (row) => {
        const bk = bookings.find((b) => b.id === row.bookingId);
        return <span className="text-xs text-ink">{bk?.code || '-'}</span>;
      },
    },
    {
      key: 'ratePercent',
      label: 'Rate',
      align: 'right',
      render: (row) => <span className="font-medium text-teal-600">{row.ratePercent}%</span>,
    },
    {
      key: 'amount',
      label: 'Payout Amount',
      align: 'right',
      sortable: true,
      render: (row) => <span className="font-bold text-navy-900">{formatINR(row.amount)}</span>,
    },
    {
      key: 'approvalStatus',
      label: 'Approval',
      render: (row) => <StatusBadge status={row.approvalStatus} size="xs" />,
    },
    {
      key: 'paymentStatus',
      label: 'Payout Status',
      render: (row) => <StatusBadge status={row.paymentStatus} size="xs" />,
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (row) =>
        can('finance', 'edit') && (
          <RowActionsMenu
            actions={[
              row.approvalStatus !== 'Approved' && {
                label: 'Approve',
                icon: Check,
                variant: 'teal',
                onClick: () => updateCommission(row.id, { approvalStatus: 'Approved' }),
              },
              row.paymentStatus !== 'Paid' && {
                label: 'Mark Paid',
                icon: CheckCircle2,
                variant: 'success',
                onClick: () =>
                  updateCommission(row.id, {
                    approvalStatus: 'Approved',
                    paymentStatus: 'Paid',
                    paidDate: new Date().toISOString().slice(0, 10),
                  }),
              },
            ]}
            fallback={
              row.paymentStatus === 'Paid' ? (
                <span className="text-[11px] text-muted">
                  Paid {formatDate(row.paidDate)}
                </span>
              ) : null
            }
          />
        ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Commissions"
        badge={`${commissions.length} records`}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-edge bg-white p-4">
          <div className="text-xs text-muted">Total Commissions</div>
          <div className="mt-1.5 font-display text-2xl font-bold text-navy-900 tabular-nums">
            {formatINR(totalComm)}
          </div>
        </div>
        <div className="rounded-xl border border-edge bg-white p-4">
          <div className="text-xs text-muted">Disbursed</div>
          <div className="mt-1.5 font-display text-2xl font-bold text-success tabular-nums">
            {formatINR(paidComm)}
          </div>
        </div>
        <div className="rounded-xl border border-edge bg-white p-4">
          <div className="text-xs text-muted">Pending Payouts</div>
          <div className="mt-1.5 font-display text-2xl font-bold text-warning tabular-nums">
            {formatINR(Math.max(0, totalComm - paidComm))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 rounded-xl border border-edge bg-surface p-4 sm:grid-cols-4">
        <div className="relative sm:col-span-2">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search recipient or booking ref..."
            className="h-9 w-full rounded-lg border border-edge bg-canvas/60 pl-9 pr-3 text-xs focus:border-teal-600 focus:bg-surface focus:outline-none"
          />
        </div>
        <select
          value={approvalFilter}
          onChange={(e) => setApprovalFilter(e.target.value)}
          className="h-9 rounded-lg border border-edge bg-canvas/60 px-3 text-xs font-medium"
        >
          <option value="All">All Approvals</option>
          <option value="Approved">Approved</option>
          <option value="Pending">Pending</option>
        </select>
        <select
          value={payoutFilter}
          onChange={(e) => setPayoutFilter(e.target.value)}
          className="h-9 rounded-lg border border-edge bg-canvas/60 px-3 text-xs font-medium"
        >
          <option value="All">All Payouts</option>
          <option value="Paid">Paid</option>
          <option value="Pending">Pending</option>
        </select>
      </div>

      <DataTable data={filtered} columns={columns} />
    </div>
  );
}
