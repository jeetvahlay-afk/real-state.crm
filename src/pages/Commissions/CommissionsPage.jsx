import React from 'react';
import { Check, CheckCircle2 } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/common/DataTable';
import RowActionsMenu from '../../components/common/RowActionsMenu';
import StatusBadge from '../../components/common/StatusBadge';
import AccessRestricted from '../../components/common/AccessRestricted';
import { useCRM } from '../../context/CRMContext';
import { formatDate, formatINR } from '../../utils/formatters';

export default function CommissionsPage() {
  const { commissions, bookings, can, updateCommission } = useCRM();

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

      <DataTable data={commissions} columns={columns} />
    </div>
  );
}
