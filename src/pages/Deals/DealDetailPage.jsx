import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpenCheck, Building2, Calendar, MessageSquarePlus, User } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import { useCRM } from '../../context/CRMContext';
import { DEAL_STAGES } from '../../constants/crmConfig';
import { formatDate, formatINR, formatINRCompact, formatTimeAgo } from '../../utils/formatters';

export default function DealDetailPage() {
  const { dealId } = useParams();
  const navigate = useNavigate();
  const {
    deals,
    contacts,
    properties,
    users,
    bookings,
    activities,
    updateDeal,
    createBooking,
    createActivity,
  } = useCRM();

  const deal = deals.find((d) => d.id === dealId);
  const [note, setNote] = useState('');
  const [bookingModal, setBookingModal] = useState(false);
  const [bookingAmount, setBookingAmount] = useState(
    deal ? Math.round(deal.value * 0.1) : 1500000
  );

  if (!deal) {
    return (
      <div className="rounded-xl border border-[#E7ECF2] bg-white p-10 text-center">
        <p className="text-sm font-semibold text-[#172B45]">Deal not found</p>
        <button
          type="button"
          onClick={() => navigate('/deals')}
          className="mt-4 rounded-lg bg-[#078C91] px-4 py-2 text-xs font-semibold text-white"
        >
          Return to Deals
        </button>
      </div>
    );
  }

  const contact = contacts.find((c) => c.id === deal.contactId);
  const property = properties.find((p) => p.id === deal.propertyId);
  const agent = users.find((u) => u.id === deal.assignedAgentId);
  const existingBooking = bookings.find((b) => b.dealId === deal.id);
  const dealActivities = activities.filter(
    (a) => a.relatedType === 'deal' && a.relatedId === deal.id
  );

  const handleLogNote = (e) => {
    e.preventDefault();
    if (!note.trim()) return;
    createActivity({
      type: 'Deal Update',
      title: `Negotiation note – ${deal.code}`,
      description: note.trim(),
      relatedType: 'deal',
      relatedId: deal.id,
      completed: true,
    });
    updateDeal(deal.id, { notes: note.trim() });
    setNote('');
  };

  const handleCreateBooking = (e) => {
    e.preventDefault();
    const created = createBooking({
      dealId: deal.id,
      contactId: deal.contactId,
      propertyId: deal.propertyId,
      agentId: deal.assignedAgentId,
      agreedValue: deal.value,
      bookingAmount: Number(bookingAmount) || Math.round(deal.value * 0.1),
      paymentPlan: 'Construction Linked Plan (CLP)',
      notes: `Booking converted from ${deal.code}`,
    });
    setBookingModal(false);
    if (created) navigate('/bookings');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={deal.title}
        subtitle={`${deal.code} · Expected Close ${formatDate(deal.expectedCloseDate)}`}
        breadcrumbs={[{ label: 'Deals', to: '/deals' }, { label: deal.code }]}
        actions={
          <>
            <button
              type="button"
              onClick={() => navigate('/deals')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E7ECF2] bg-white px-3.5 py-2 text-xs font-semibold text-[#172B45]"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </button>
            {!existingBooking && (
              <button
                type="button"
                onClick={() => {
                  setBookingAmount(Math.round(deal.value * 0.1));
                  setBookingModal(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#078C91] px-4 py-2 text-xs font-semibold text-white hover:bg-[#06757a]"
              >
                <BookOpenCheck className="h-4 w-4" />
                Convert to Booking
              </button>
            )}
          </>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-4 space-y-5">
          <div className="rounded-xl border border-[#E7ECF2] bg-white p-5 space-y-4">
            <div className="flex items-center justify-between">
              <StatusBadge status={deal.stage} />
              <span className="text-xs font-bold text-[#078C91]">{deal.probability}% Probability</span>
            </div>

            <div>
              <div className="text-[11px] font-medium text-[#758397]">Deal Value</div>
              <div className="mt-1 font-display text-2xl font-bold text-[#102B46] tabular-nums">
                {formatINR(deal.value)}
              </div>
              <div className="text-xs text-[#758397]">{formatINRCompact(deal.value)}</div>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#758397]">
                Pipeline Stage
              </label>
              <select
                value={deal.stage}
                onChange={(e) => updateDeal(deal.id, { stage: e.target.value })}
                className="h-9 w-full rounded-lg border border-[#E7ECF2] bg-[#F5F7FA] px-3 text-xs font-semibold"
              >
                {DEAL_STAGES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label} ({s.probability}%)
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2.5 border-t border-[#E7ECF2] pt-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-[#758397]">
                  <User className="h-3.5 w-3.5" /> Customer
                </span>
                <span className="font-semibold text-[#172B45]">{contact?.name || '—'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-[#758397]">
                  <Building2 className="h-3.5 w-3.5" /> Property
                </span>
                <span className="font-semibold text-[#172B45]">{property?.title || '—'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-[#758397]">
                  <Calendar className="h-3.5 w-3.5" /> Target Close
                </span>
                <span className="font-semibold text-[#172B45]">
                  {formatDate(deal.expectedCloseDate)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#758397]">Assigned Advisor</span>
                <span className="font-semibold text-[#172B45]">{agent?.name || '—'}</span>
              </div>
            </div>
          </div>

          {existingBooking && (
            <div className="rounded-xl border border-[#27A66A]/30 bg-[#27A66A]/[0.06] p-4">
              <div className="text-xs font-semibold text-[#1F8B58]">Booking Confirmed</div>
              <div className="mt-1 text-xs text-[#172B45]">
                Linked record: <strong>{existingBooking.code}</strong>
              </div>
              <button
                type="button"
                onClick={() => navigate('/bookings')}
                className="mt-2.5 text-xs font-semibold text-[#078C91] hover:underline"
              >
                Open Bookings →
              </button>
            </div>
          )}
        </div>

        <div className="lg:col-span-8 space-y-5">
          {property && (
            <div className="flex flex-col gap-4 rounded-xl border border-[#E7ECF2] bg-white p-5 sm:flex-row sm:items-center">
              <img
                src={property.imageUrl}
                alt={property.title}
                className="h-24 w-36 shrink-0 rounded-lg object-cover"
              />
              <div className="flex-1">
                <div className="text-xs font-semibold text-[#078C91]">{property.code}</div>
                <h3 className="font-display text-base font-bold text-[#172B45]">{property.title}</h3>
                <p className="mt-0.5 text-xs text-[#758397]">
                  {property.address} · {property.areaSqFt} Sq.Ft
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate(`/properties/${property.id}`)}
                className="rounded-lg border border-[#E7ECF2] px-3.5 py-2 text-xs font-semibold text-[#172B45] hover:bg-[#F5F7FA]"
              >
                Inspect Property
              </button>
            </div>
          )}

          <div className="rounded-xl border border-[#E7ECF2] bg-white p-5">
            <h3 className="font-display text-sm font-semibold text-[#172B45]">
              Negotiation Notes & Activity History
            </h3>
            <p className="mt-2 rounded-lg bg-[#F5F7FA] p-3 text-xs text-[#172B45]">
              {deal.notes || 'No negotiation notes logged yet.'}
            </p>
            <form onSubmit={handleLogNote} className="mt-4 flex gap-2">
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Add offer update, counter-proposal, or closing note..."
                className="h-9 flex-1 rounded-lg border border-[#E7ECF2] px-3 text-xs focus:border-[#078C91] focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#078C91] px-3.5 text-xs font-semibold text-white"
              >
                <MessageSquarePlus className="h-3.5 w-3.5" />
                Save Note
              </button>
            </form>

            <div className="mt-4 divide-y divide-[#E7ECF2]">
              {dealActivities.map((act) => (
                <div key={act.id} className="py-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#172B45]">{act.title}</span>
                    <span className="text-[11px] text-[#758397]">{formatTimeAgo(act.timestamp)}</span>
                  </div>
                  <p className="mt-0.5 text-xs text-[#758397]">{act.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <Modal
        open={bookingModal}
        onClose={() => setBookingModal(false)}
        title="Convert Deal to Booking"
        subtitle={`Create confirmed booking for ${deal.title} and reserve property.`}
        size="sm"
      >
        <form onSubmit={handleCreateBooking} className="space-y-4">
          <div className="rounded-lg bg-[#F5F7FA] p-3 text-xs space-y-1">
            <div>
              <span className="text-[#758397]">Customer:</span>{' '}
              <strong className="text-[#172B45]">{contact?.name}</strong>
            </div>
            <div>
              <span className="text-[#758397]">Agreed Value:</span>{' '}
              <strong className="text-[#102B46]">{formatINR(deal.value)}</strong>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#172B45]">
              Initial Booking Token Amount (INR)
            </label>
            <input
              type="number"
              required
              value={bookingAmount}
              onChange={(e) => setBookingAmount(e.target.value)}
              className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setBookingModal(false)}
              className="rounded-lg border border-[#E7ECF2] px-3.5 py-2 text-xs font-semibold"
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
    </div>
  );
}
