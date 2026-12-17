import React from 'react';
import { Check, CheckCircle2, Percent } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import AccessRestricted from '../../components/common/AccessRestricted';
import { useCRM } from '../../context/CRMContext';
import { formatDate, formatINR, formatINRCompact } from '../../utils/formatters';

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
      key: 'code',
      label: 'Commission ID',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-2">
          <Percent className="h-4 w-4 text-[#078C91]" />
          <span className="font-semibold text-[#172B45]">{row.code}</span>
        </div>
      ),
    },
    {
      key: 'recipientName',
      label: 'Recipient',
      sortable: true,
      render: (row) => (
        <div>
          <div className="font-semibold text-[#172B45]">{row.recipientName}</div>
          <div className="text-[11px] text-[#758397]">{row.recipientType}</div>
        </div>
      ),
    },
    {
      key: 'bookingId',
      label: 'Booking Ref',
      render: (row) => {
        const bk = bookings.find((b) => b.id === row.bookingId);
        return <span className="text-xs text-[#172B45]">{bk?.code || '—'}</span>;
      },
    },
    {
      key: 'dealValue',
      label: 'Deal Basis',
      align: 'right',
      render: (row) => <span>{formatINRCompact(row.dealValue)}</span>,
    },
    {
      key: 'ratePercent',
      label: 'Rate',
      align: 'right',
      render: (row) => <span className="font-medium text-[#078C91]">{row.ratePercent}%</span>,
    },
    {
      key: 'amount',
      label: 'Payout Amount',
      align: 'right',
      sortable: true,
      render: (row) => <span className="font-bold text-[#102B46]">{formatINR(row.amount)}</span>,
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
          <div className="flex items-center justify-end gap-1.5">
            {row.approvalStatus !== 'Approved' && (
              <button
                type="button"
                onClick={() => updateCommission(row.id, { approvalStatus: 'Approved' })}
                className="inline-flex items-center gap-1 rounded-md border border-[#078C91]/30 px-2 py-1 text-[11px] font-semibold text-[#078C91] hover:bg-[#078C91] hover:text-white"
              >
                <Check className="h-3 w-3" />
                Approve
              </button>
            )}
            {row.paymentStatus !== 'Paid' && (
              <button
                type="button"
                onClick={() =>
                  updateCommission(row.id, {
                    approvalStatus: 'Approved',
                    paymentStatus: 'Paid',
                    paidDate: new Date().toISOString().slice(0, 10),
                  })
                }
                className="inline-flex items-center gap-1 rounded-md bg-[#27A66A] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#1f8b58]"
              >
                <CheckCircle2 className="h-3 w-3" />
                Mark Paid
              </button>
            )}
            {row.paymentStatus === 'Paid' && (
              <span className="text-[11px] text-[#758397]">
                Paid {formatDate(row.paidDate)}
              </span>
            )}
          </div>
        ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Commissions & Brokerage Payouts"
        breadcrumbs={[{ label: 'Financial Management', to: '/dashboard' }, { label: 'Commissions' }]}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-[#E7ECF2] bg-white p-4">
          <div className="text-xs text-[#758397]">Total Commissions</div>
          <div className="mt-1.5 font-display text-2xl font-bold text-[#102B46] tabular-nums">
            {formatINR(totalComm)}
          </div>
        </div>
        <div className="rounded-xl border border-[#E7ECF2] bg-white p-4">
          <div className="text-xs text-[#758397]">Disbursed</div>
          <div className="mt-1.5 font-display text-2xl font-bold text-[#27A66A] tabular-nums">
            {formatINR(paidComm)}
          </div>
        </div>
        <div className="rounded-xl border border-[#E7ECF2] bg-white p-4">
          <div className="text-xs text-[#758397]">Pending Payouts</div>
          <div className="mt-1.5 font-display text-2xl font-bold text-[#F2A23A] tabular-nums">
            {formatINR(Math.max(0, totalComm - paidComm))}
          </div>
        </div>
      </div>

      <DataTable data={commissions} columns={columns} />
    </div>
  );
}
