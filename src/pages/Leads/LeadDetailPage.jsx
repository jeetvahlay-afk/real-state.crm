import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRightLeft,
  CalendarPlus,
  Mail,
  MapPin,
  MessageSquarePlus,
  Phone,
  User,
} from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import { useCRM } from '../../context/CRMContext';
import { LEAD_SOURCES, LEAD_STATUSES } from '../../constants/crmConfig';
import { formatDateTime, formatINRCompact, formatTimeAgo } from '../../utils/formatters';

export default function LeadDetailPage() {
  const { leadId } = useParams();
  const navigate = useNavigate();
  const {
    leads,
    properties,
    users,
    deals,
    siteVisits,
    activities,
    updateLead,
    convertLead,
    createActivity,
    createSiteVisit,
  } = useCRM();

  const lead = leads.find((l) => l.id === leadId);
  const [noteText, setNoteText] = useState('');
  const [visitOpen, setVisitOpen] = useState(false);
  const [visitDate, setVisitDate] = useState('2026-12-20T11:30');
  const [visitPropId, setVisitPropId] = useState(lead?.interestedPropertyIds?.[0] || properties[0]?.id || '');

  if (!lead) {
    return (
      <div className="rounded-xl border border-edge bg-white p-10 text-center">
        <p className="text-sm font-semibold text-ink">Lead record not found</p>
        <button
          type="button"
          onClick={() => navigate('/leads')}
          className="mt-4 rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white"
        >
          Return to Leads
        </button>
      </div>
    );
  }

  const agent = users.find((u) => u.id === lead.assignedAgentId);
  const source = LEAD_SOURCES.find((s) => s.id === lead.sourceId);
  const matchedProperties = properties.filter((p) => lead.interestedPropertyIds.includes(p.id));
  const relatedDeals = deals.filter((d) => d.leadId === lead.id);
  const relatedVisits = siteVisits.filter((v) => v.leadId === lead.id);
  const leadActivities = activities.filter(
    (a) => a.relatedType === 'lead' && a.relatedId === lead.id
  );

  const handleAddNote = (e) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    createActivity({
      type: 'Note',
      title: `Note logged for ${lead.name}`,
      description: noteText.trim(),
      relatedType: 'lead',
      relatedId: lead.id,
      completed: true,
    });
    updateLead(lead.id, { notes: noteText.trim() });
    setNoteText('');
  };

  const handleScheduleVisit = (e) => {
    e.preventDefault();
    const prop = properties.find((p) => p.id === visitPropId);
    createSiteVisit({
      title: `Site Visit – ${prop?.title || lead.name}`,
      type: 'Site Visit',
      leadId: lead.id,
      contactId: lead.contactId || '',
      propertyId: visitPropId,
      agentId: lead.assignedAgentId,
      scheduledAt: visitDate,
      location: prop ? `${prop.locality}, ${prop.city}` : lead.preferredLocations[0] || 'Ahmedabad',
      notes: `Scheduled from lead profile ${lead.code}.`,
    });
    updateLead(lead.id, { status: 'Site Visit Scheduled' });
    setVisitOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={lead.name}
        actions={
          <>
            <button
              type="button"
              onClick={() => navigate('/leads')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-edge bg-white px-3.5 py-2 text-xs font-semibold text-ink"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </button>
            <button
              type="button"
              onClick={() => setVisitOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-edge bg-white px-3.5 py-2 text-xs font-semibold text-ink hover:bg-canvas"
            >
              <CalendarPlus className="h-4 w-4 text-teal-600" />
              Schedule Visit
            </button>
            {lead.status !== 'Converted' && (
              <button
                type="button"
                onClick={() => {
                  const res = convertLead(lead.id, { createDeal: true });
                  if (res?.deal) navigate(`/deals/${res.deal.id}`);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700"
              >
                <ArrowRightLeft className="h-4 w-4" />
                Convert to Deal
              </button>
            )}
          </>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Summary Column */}
        <div className="space-y-5 lg:col-span-4">
          <div className="rounded-xl border border-edge bg-white p-5 space-y-4">
            <div className="flex items-center justify-between">
              <StatusBadge status={lead.status} />
              <StatusBadge status={lead.priority} />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-muted">
                Update Stage
              </label>
              <select
                value={lead.status}
                onChange={(e) => updateLead(lead.id, { status: e.target.value })}
                className="h-9 w-full rounded-lg border border-edge bg-canvas px-3 text-xs font-semibold text-ink focus:border-teal-600 focus:outline-none"
              >
                {LEAD_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2.5 border-t border-edge pt-3 text-xs">
              <div className="flex items-center gap-2.5 text-ink">
                <Phone className="h-4 w-4 text-teal-600" />
                <span>{lead.phone}</span>
              </div>
              <div className="flex items-center gap-2.5 text-ink">
                <Mail className="h-4 w-4 text-teal-600" />
                <span>{lead.email || 'Not provided'}</span>
              </div>
              <div className="flex items-center gap-2.5 text-ink">
                <MapPin className="h-4 w-4 text-teal-600" />
                <span>{lead.preferredLocations.join(', ') || 'Any location'}</span>
              </div>
              <div className="flex items-center gap-2.5 text-ink">
                <User className="h-4 w-4 text-teal-600" />
                <span>Advisor: {agent?.name || 'Unassigned'}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 border-t border-edge pt-3">
              <div>
                <div className="text-[11px] text-muted">Max Budget</div>
                <div className="mt-0.5 font-display text-sm font-bold text-navy-900">
                  {lead.budgetMax ? formatINRCompact(lead.budgetMax) : '-'}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-muted">Lead Score</div>
                <div className="mt-0.5 font-display text-sm font-bold text-teal-600">
                  {lead.score || 0} / 100
                </div>
              </div>
              <div>
                <div className="text-[11px] text-muted">Source</div>
                <div className="mt-0.5 text-xs font-medium text-ink">
                  {source?.name || 'Direct'}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-muted">Next Follow-up</div>
                <div className="mt-0.5 text-xs font-medium text-ink">
                  {formatDateTime(lead.nextFollowUpAt)}
                </div>
              </div>
            </div>
          </div>

          {/* Notes Box */}
          <div className="rounded-xl border border-edge bg-white p-5">
            <h3 className="font-display text-sm font-semibold text-ink">Latest Note</h3>
            <p className="mt-2 rounded-lg bg-canvas p-3 text-xs leading-relaxed text-ink">
              {lead.notes || 'No requirements logged yet.'}
            </p>
          </div>
        </div>

        {/* Right Operational Column */}
        <div className="space-y-5 lg:col-span-8">
          {/* Interested Properties */}
          <div className="rounded-xl border border-edge bg-white p-5">
            <h3 className="font-display text-sm font-semibold text-ink">
              Matched & Interested Properties ({matchedProperties.length})
            </h3>
            {matchedProperties.length === 0 ? (
              <p className="mt-3 text-xs text-muted">
                No specific property linked yet.
              </p>
            ) : (
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {matchedProperties.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => navigate(`/properties/${p.id}`)}
                    className="flex items-center gap-3 rounded-xl border border-edge p-2.5 text-left hover:border-teal-600/40 transition-colors"
                  >
                    <img
                      src={p.imageUrl}
                      alt={p.title}
                      className="h-14 w-16 shrink-0 rounded-lg object-cover"
                    />
                    <div className="min-w-0">
                      <div className="truncate text-xs font-semibold text-ink">{p.title}</div>
                      <div className="text-[11px] text-muted">
                        {p.locality}, {p.city}
                      </div>
                      <div className="mt-0.5 text-xs font-bold text-teal-600">
                        {formatINRCompact(p.price)}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Related Deals & Site Visits */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="rounded-xl border border-edge bg-white p-5">
              <h3 className="font-display text-sm font-semibold text-ink">
                Linked Deals ({relatedDeals.length})
              </h3>
              <div className="mt-3 space-y-2.5">
                {relatedDeals.length === 0 ? (
                  <p className="text-xs text-muted">No deals created yet.</p>
                ) : (
                  relatedDeals.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => navigate(`/deals/${d.id}`)}
                      className="flex w-full items-center justify-between rounded-lg border border-edge p-2.5 text-left hover:bg-canvas"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-xs font-semibold text-ink">{d.title}</div>
                        <div className="text-[11px] text-muted">{d.stage}</div>
                      </div>
                      <span className="text-xs font-bold text-navy-900">
                        {formatINRCompact(d.value)}
                      </span>
                    </button>
                  ))
                )}
              </div>
            </div>

            <div className="rounded-xl border border-edge bg-white p-5">
              <h3 className="font-display text-sm font-semibold text-ink">
                Site Visits ({relatedVisits.length})
              </h3>
              <div className="mt-3 space-y-2.5">
                {relatedVisits.length === 0 ? (
                  <p className="text-xs text-muted">No site visits scheduled.</p>
                ) : (
                  relatedVisits.map((v) => (
                    <div
                      key={v.id}
                      className="flex items-center justify-between rounded-lg border border-edge p-2.5"
                    >
                      <div>
                        <div className="text-xs font-semibold text-ink">{v.title}</div>
                        <div className="text-[11px] text-muted">
                          {formatDateTime(v.scheduledAt)}
                        </div>
                      </div>
                      <StatusBadge status={v.status} size="xs" />
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Add Note & Activity History */}
          <div className="rounded-xl border border-edge bg-white p-5">
            <h3 className="font-display text-sm font-semibold text-ink">
              Activity History & Notes
            </h3>
            <form onSubmit={handleAddNote} className="mt-3 flex gap-2">
              <input
                type="text"
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="Add note..."
                className="h-9 flex-1 rounded-lg border border-edge px-3 text-xs focus:border-teal-600 focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-3.5 text-xs font-semibold text-white hover:bg-teal-700"
              >
                <MessageSquarePlus className="h-3.5 w-3.5" />
                Log Note
              </button>
            </form>

            <div className="mt-4 divide-y divide-edge">
              {leadActivities.length === 0 ? (
                <p className="py-4 text-xs text-muted">No timeline entries logged yet.</p>
              ) : (
                leadActivities.map((act) => (
                  <div key={act.id} className="py-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-ink">{act.title}</span>
                      <span className="text-[11px] text-muted">
                        {formatTimeAgo(act.timestamp)}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      <Modal
        open={visitOpen}
        onClose={() => setVisitOpen(false)}
        title={`Schedule Site Visit for ${lead.name}`}
        size="sm"
      >
        <form onSubmit={handleScheduleVisit} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-ink">Property</label>
            <select
              value={visitPropId}
              onChange={(e) => setVisitPropId(e.target.value)}
              className="h-9 w-full rounded-lg border border-edge px-3 text-sm"
            >
              {properties.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title} ({p.city})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-ink">Date & Time</label>
            <input
              type="datetime-local"
              value={visitDate}
              onChange={(e) => setVisitDate(e.target.value)}
              className="h-9 w-full rounded-lg border border-edge px-3 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setVisitOpen(false)}
              className="rounded-lg border border-edge px-3.5 py-2 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white"
            >
              Confirm Visit
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
