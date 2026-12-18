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
      <div className="rounded-xl border border-edge bg-white p-10 text-center">
        <p className="text-sm font-semibold text-ink">Deal not found</p>
        <button
          type="button"
          onClick={() => navigate('/deals')}
          className="mt-4 rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white"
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
        actions={
          <>
            <button
              type="button"
              onClick={() => navigate('/deals')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-edge bg-white px-3.5 py-2 text-xs font-semibold text-ink"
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
                className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700"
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
          <div className="rounded-xl border border-edge bg-white p-5 space-y-4">
            <div className="flex items-center justify-between">
              <StatusBadge status={deal.stage} />
              <span className="text-xs font-bold text-teal-600">{deal.probability}% Probability</span>
            </div>

            <div>
              <div className="text-[11px] font-medium text-muted">Deal Value</div>
              <div className="mt-1 font-display text-2xl font-bold text-navy-900 tabular-nums">
                {formatINR(deal.value)}
              </div>
              <div className="text-xs text-muted">{formatINRCompact(deal.value)}</div>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-muted">
                Pipeline Stage
              </label>
              <select
                value={deal.stage}
                onChange={(e) => updateDeal(deal.id, { stage: e.target.value })}
                className="h-9 w-full rounded-lg border border-edge bg-canvas px-3 text-xs font-semibold"
              >
                {DEAL_STAGES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label} ({s.probability}%)
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2.5 border-t border-edge pt-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-muted">
                  <User className="h-3.5 w-3.5" /> Customer
                </span>
                <span className="font-semibold text-ink">{contact?.name || '-'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-muted">
                  <Building2 className="h-3.5 w-3.5" /> Property
                </span>
                <span className="font-semibold text-ink">{property?.title || '-'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-muted">
                  <Calendar className="h-3.5 w-3.5" /> Target Close
                </span>
                <span className="font-semibold text-ink">
                  {formatDate(deal.expectedCloseDate)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted">Assigned Advisor</span>
                <span className="font-semibold text-ink">{agent?.name || '-'}</span>
              </div>
            </div>
          </div>

          {existingBooking && (
            <div className="rounded-xl border border-success/30 bg-success/[0.06] p-4">
              <div className="text-xs font-semibold text-success-dark">Booking Confirmed</div>
              <div className="mt-1 text-xs text-ink">
                Linked record: <strong>{existingBooking.code}</strong>
              </div>
              <button
                type="button"
                onClick={() => navigate('/bookings')}
                className="mt-2.5 text-xs font-semibold text-teal-600 hover:underline"
              >
                Open Bookings →
              </button>
            </div>
          )}
        </div>

        <div className="lg:col-span-8 space-y-5">
          {property && (
            <div className="flex flex-col gap-4 rounded-xl border border-edge bg-white p-5 sm:flex-row sm:items-center">
              <img
                src={property.imageUrl}
                alt={property.title}
                className="h-24 w-36 shrink-0 rounded-lg object-cover"
              />
              <div className="flex-1">
                <div className="text-xs font-semibold text-teal-600">{property.code}</div>
                <h3 className="font-display text-base font-bold text-ink">{property.title}</h3>
                <p className="mt-0.5 text-xs text-muted">
                  {property.address} · {property.areaSqFt} Sq.Ft
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate(`/properties/${property.id}`)}
                className="rounded-lg border border-edge px-3.5 py-2 text-xs font-semibold text-ink hover:bg-canvas"
              >
                Inspect Property
              </button>
            </div>
          )}

          <div className="rounded-xl border border-edge bg-white p-5">
            <h3 className="font-display text-sm font-semibold text-ink">
              Negotiation Notes & Activity History
            </h3>
            <p className="mt-2 rounded-lg bg-canvas p-3 text-xs text-ink">
              {deal.notes || 'No negotiation notes logged yet.'}
            </p>
            <form onSubmit={handleLogNote} className="mt-4 flex gap-2">
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Add note..."
                className="h-9 flex-1 rounded-lg border border-edge px-3 text-xs focus:border-teal-600 focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-3.5 text-xs font-semibold text-white"
              >
                <MessageSquarePlus className="h-3.5 w-3.5" />
                Save Note
              </button>
            </form>

            <div className="mt-4 divide-y divide-edge">
              {dealActivities.map((act) => (
                <div key={act.id} className="py-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-ink">{act.title}</span>
                    <span className="text-[11px] text-muted">{formatTimeAgo(act.timestamp)}</span>
                  </div>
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
        size="sm"
      >
        <form onSubmit={handleCreateBooking} className="space-y-4">
          <div className="rounded-lg bg-canvas p-3 text-xs space-y-1">
            <div>
              <span className="text-muted">Customer:</span>{' '}
              <strong className="text-ink">{contact?.name}</strong>
            </div>
            <div>
              <span className="text-muted">Agreed Value:</span>{' '}
              <strong className="text-navy-900">{formatINR(deal.value)}</strong>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-ink">
              Initial Booking Token Amount (INR)
            </label>
            <input
              type="number"
              required
              value={bookingAmount}
              onChange={(e) => setBookingAmount(e.target.value)}
              className="h-9 w-full rounded-lg border border-edge px-3 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setBookingModal(false)}
              className="rounded-lg border border-edge px-3.5 py-2 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white"
            >
              Confirm Booking
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
