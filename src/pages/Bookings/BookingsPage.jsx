import React, { useMemo, useState } from 'react';
import { BookOpenCheck, Eye, Plus, Search } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import AccessRestricted from '../../components/common/AccessRestricted';
import { useCRM } from '../../context/CRMContext';
import { BOOKING_STATUSES } from '../../constants/crmConfig';
import { formatDate, formatINR, formatINRCompact } from '../../utils/formatters';

export default function BookingsPage() {
  const {
    bookings,
    contacts,
    properties,
    deals,
    payments,
    can,
    createBooking,
    updateBookingStatus,
  } = useCRM();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [detailBooking, setDetailBooking] = useState(null);

  const [form, setForm] = useState({
    contactId: contacts[0]?.id || '',
    propertyId: properties.find((p) => p.status === 'Available')?.id || properties[0]?.id || '',
    dealId: deals[0]?.id || '',
    agreedValue: 28500000,
    bookingAmount: 2850000,
    paymentPlan: 'Construction Linked Plan (CLP)',
    notes: '',
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return bookings.filter((b) => {
      if (statusFilter !== 'All' && b.status !== statusFilter) return false;
      if (!q) return true;
      const c = contacts.find((x) => x.id === b.contactId);
      const p = properties.find((x) => x.id === b.propertyId);
      return (
        b.code.toLowerCase().includes(q) ||
        (c?.name || '').toLowerCase().includes(q) ||
        (p?.title || '').toLowerCase().includes(q)
      );
    });
  }, [bookings, contacts, properties, query, statusFilter]);

  if (!can('finance', 'view')) {
    return <AccessRestricted moduleName="Bookings" />;
  }

  const handleCreate = (e) => {
    e.preventDefault();
    createBooking({
      ...form,
      agreedValue: Number(form.agreedValue) || 0,
      bookingAmount: Number(form.bookingAmount) || 0,
    });
    setModalOpen(false);
  };

  const columns = [
    {
      key: 'code',
      label: 'Booking Ref',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#078C91]/10 text-[#078C91]">
            <BookOpenCheck className="h-4 w-4" />
          </div>
          <div>
            <div className="font-semibold text-[#172B45]">{row.code}</div>
            <div className="text-[11px] text-[#758397]">{formatDate(row.bookingDate)}</div>
          </div>
        </div>
      ),
    },
    {
      key: 'contactId',
      label: 'Customer',
      render: (row) => {
        const c = contacts.find((x) => x.id === row.contactId);
        return <span className="font-medium text-[#172B45]">{c?.name || '—'}</span>;
      },
    },
    {
      key: 'propertyId',
      label: 'Property',
      render: (row) => {
        const p = properties.find((x) => x.id === row.propertyId);
        return (
          <div>
            <div className="text-xs font-medium text-[#172B45]">{p?.title || '—'}</div>
            <div className="text-[11px] text-[#758397]">{p?.city}</div>
          </div>
        );
      },
    },
    {
      key: 'agreedValue',
      label: 'Agreed Value',
      sortable: true,
      align: 'right',
      render: (row) => (
        <span className="font-semibold text-[#102B46]">{formatINRCompact(row.agreedValue)}</span>
      ),
    },
    {
      key: 'bookingAmount',
      label: 'Booking Token',
      align: 'right',
      render: (row) => <span className="text-xs font-medium">{formatINR(row.bookingAmount)}</span>,
    },
    {
      key: 'collected',
      label: 'Collected',
      align: 'right',
      render: (row) => {
        const paid = payments
          .filter((p) => p.bookingId === row.id)
          .reduce((s, p) => s + (Number(p.amount) || 0), 0);
        return <span className="font-semibold text-[#27A66A]">{formatINRCompact(paid)}</span>;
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
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setDetailBooking(row);
          }}
          className="rounded-md p-1.5 text-[#758397] hover:bg-[#F5F7FA] hover:text-[#078C91]"
        >
          <Eye className="h-4 w-4" />
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Booking Management"
        breadcrumbs={[{ label: 'Financial Management', to: '/dashboard' }, { label: 'Bookings' }]}
        actions={
          can('finance', 'create') && (
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#078C91] px-4 py-2 text-xs font-semibold text-white hover:bg-[#06757a]"
            >
              <Plus className="h-4 w-4" />
              New Booking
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
            placeholder="Search by booking code, customer, or property..."
            className="h-9 w-full rounded-lg border border-[#E7ECF2] bg-[#F5F7FA]/60 pl-9 pr-3 text-xs focus:border-[#078C91] focus:bg-white focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-9 rounded-lg border border-[#E7ECF2] px-3 text-xs"
        >
          <option value="All">All Statuses</option>
          {BOOKING_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <DataTable
        data={filtered}
        columns={columns}
        onRowClick={(row) => setDetailBooking(row)}
      />

      {/* Create Booking Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Create Property Booking"
      >
        <form onSubmit={handleCreate} className="space-y-4">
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
                    agreedValue: p?.price || form.agreedValue,
                    bookingAmount: p ? Math.round(p.price * 0.1) : form.bookingAmount,
                  });
                }}
                className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
              >
                {properties.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title} ({p.status})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Agreed Value (INR)</label>
              <input
                type="number"
                required
                value={form.agreedValue}
                onChange={(e) => setForm({ ...form, agreedValue: e.target.value })}
                className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Booking Amount (INR)</label>
              <input
                type="number"
                required
                value={form.bookingAmount}
                onChange={(e) => setForm({ ...form, bookingAmount: e.target.value })}
                className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Payment Plan</label>
            <select
              value={form.paymentPlan}
              onChange={(e) => setForm({ ...form, paymentPlan: e.target.value })}
              className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
            >
              <option value="Construction Linked Plan (CLP)">Construction Linked Plan (CLP)</option>
              <option value="20-80 Bank Disbursal">20-80 Bank Disbursal</option>
              <option value="Down Payment Plan">Down Payment Plan</option>
              <option value="30-40-30 Commercial Milestone">30-40-30 Commercial Milestone</option>
            </select>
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
              Confirm Booking
            </button>
          </div>
        </form>
      </Modal>

      {/* Booking Detail Modal */}
      <Modal
        open={!!detailBooking}
        onClose={() => setDetailBooking(null)}
        title={`Booking ${detailBooking?.code || ''}`}
        subtitle={detailBooking?.paymentPlan}
      >
        {detailBooking && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3 rounded-lg bg-[#F5F7FA] p-3">
              <div>
                <span className="text-[#758397]">Customer:</span>{' '}
                <strong>
                  {contacts.find((c) => c.id === detailBooking.contactId)?.name}
                </strong>
              </div>
              <div>
                <span className="text-[#758397]">Property:</span>{' '}
                <strong>
                  {properties.find((p) => p.id === detailBooking.propertyId)?.title}
                </strong>
              </div>
              <div>
                <span className="text-[#758397]">Agreed Value:</span>{' '}
                <strong>{formatINR(detailBooking.agreedValue)}</strong>
              </div>
              <div>
                <span className="text-[#758397]">Booking Token:</span>{' '}
                <strong>{formatINR(detailBooking.bookingAmount)}</strong>
              </div>
            </div>

            {can('finance', 'edit') && (
              <div>
                <label className="mb-1 block font-semibold text-[#172B45]">
                  Booking Status
                </label>
                <select
                  value={detailBooking.status}
                  onChange={(e) => {
                    updateBookingStatus(detailBooking.id, e.target.value);
                    setDetailBooking({ ...detailBooking, status: e.target.value });
                  }}
                  className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 font-semibold"
                >
                  {BOOKING_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <h4 className="mb-2 font-semibold text-[#172B45]">Linked Payment Schedule</h4>
              <div className="space-y-2">
                {payments
                  .filter((p) => p.bookingId === detailBooking.id)
                  .map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between rounded-lg border border-[#E7ECF2] p-2.5"
                    >
                      <div>
                        <div className="font-semibold text-[#172B45]">
                          {p.invoiceNumber} · {p.type}
                        </div>
                        <div className="text-[11px] text-[#758397]">
                          Due {formatDate(p.dueDate)} · Expected {formatINR(p.expectedAmount)}
                        </div>
                      </div>
                      <StatusBadge status={p.status} size="xs" />
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
