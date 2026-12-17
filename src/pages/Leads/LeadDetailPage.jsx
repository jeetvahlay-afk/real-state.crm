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
      <div className="rounded-xl border border-[#E7ECF2] bg-white p-10 text-center">
        <p className="text-sm font-semibold text-[#172B45]">Lead record not found</p>
        <button
          type="button"
          onClick={() => navigate('/leads')}
          className="mt-4 rounded-lg bg-[#078C91] px-4 py-2 text-xs font-semibold text-white"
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
        subtitle={`${lead.code} · ${lead.leadType} (${lead.requirement})`}
        breadcrumbs={[
          { label: 'Leads', to: '/leads' },
          { label: lead.code },
        ]}
        actions={
          <>
            <button
              type="button"
              onClick={() => navigate('/leads')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E7ECF2] bg-white px-3.5 py-2 text-xs font-semibold text-[#172B45]"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </button>
            <button
              type="button"
              onClick={() => setVisitOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E7ECF2] bg-white px-3.5 py-2 text-xs font-semibold text-[#172B45] hover:bg-[#F5F7FA]"
            >
              <CalendarPlus className="h-4 w-4 text-[#078C91]" />
              Schedule Visit
            </button>
            {lead.status !== 'Converted' && (
              <button
                type="button"
                onClick={() => {
                  const res = convertLead(lead.id, { createDeal: true });
                  if (res?.deal) navigate(`/deals/${res.deal.id}`);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#078C91] px-4 py-2 text-xs font-semibold text-white hover:bg-[#06757a]"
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
          <div className="rounded-xl border border-[#E7ECF2] bg-white p-5 space-y-4">
            <div className="flex items-center justify-between">
              <StatusBadge status={lead.status} />
              <StatusBadge status={lead.priority} />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#758397]">
                Update Stage
              </label>
              <select
                value={lead.status}
                onChange={(e) => updateLead(lead.id, { status: e.target.value })}
                className="h-9 w-full rounded-lg border border-[#E7ECF2] bg-[#F5F7FA] px-3 text-xs font-semibold text-[#172B45] focus:border-[#078C91] focus:outline-none"
              >
                {LEAD_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2.5 border-t border-[#E7ECF2] pt-3 text-xs">
              <div className="flex items-center gap-2.5 text-[#172B45]">
                <Phone className="h-4 w-4 text-[#078C91]" />
                <span>{lead.phone}</span>
              </div>
              <div className="flex items-center gap-2.5 text-[#172B45]">
                <Mail className="h-4 w-4 text-[#078C91]" />
                <span>{lead.email || 'Not provided'}</span>
              </div>
              <div className="flex items-center gap-2.5 text-[#172B45]">
                <MapPin className="h-4 w-4 text-[#078C91]" />
                <span>{lead.preferredLocations.join(', ') || 'Any location'}</span>
              </div>
              <div className="flex items-center gap-2.5 text-[#172B45]">
                <User className="h-4 w-4 text-[#078C91]" />
                <span>Advisor: {agent?.name || 'Unassigned'}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 border-t border-[#E7ECF2] pt-3">
              <div>
                <div className="text-[11px] text-[#758397]">Max Budget</div>
                <div className="mt-0.5 font-display text-sm font-bold text-[#102B46]">
                  {lead.budgetMax ? formatINRCompact(lead.budgetMax) : '—'}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#758397]">Lead Score</div>
                <div className="mt-0.5 font-display text-sm font-bold text-[#078C91]">
                  {lead.score || 0} / 100
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#758397]">Source</div>
                <div className="mt-0.5 text-xs font-medium text-[#172B45]">
                  {source?.name || 'Direct'}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#758397]">Next Follow-up</div>
                <div className="mt-0.5 text-xs font-medium text-[#172B45]">
                  {formatDateTime(lead.nextFollowUpAt)}
                </div>
              </div>
            </div>
          </div>

          {/* Notes Box */}
          <div className="rounded-xl border border-[#E7ECF2] bg-white p-5">
            <h3 className="font-display text-sm font-semibold text-[#172B45]">Latest Note</h3>
            <p className="mt-2 rounded-lg bg-[#F5F7FA] p-3 text-xs leading-relaxed text-[#172B45]">
              {lead.notes || 'No requirements logged yet.'}
            </p>
          </div>
        </div>

        {/* Right Operational Column */}
        <div className="space-y-5 lg:col-span-8">
          {/* Interested Properties */}
          <div className="rounded-xl border border-[#E7ECF2] bg-white p-5">
            <h3 className="font-display text-sm font-semibold text-[#172B45]">
              Matched & Interested Properties ({matchedProperties.length})
            </h3>
            {matchedProperties.length === 0 ? (
              <p className="mt-3 text-xs text-[#758397]">
                No specific property linked yet.
              </p>
            ) : (
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {matchedProperties.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => navigate(`/properties/${p.id}`)}
                    className="flex items-center gap-3 rounded-xl border border-[#E7ECF2] p-2.5 text-left hover:border-[#078C91]/40 transition-colors"
                  >
                    <img
                      src={p.imageUrl}
                      alt={p.title}
                      className="h-14 w-16 shrink-0 rounded-lg object-cover"
                    />
                    <div className="min-w-0">
                      <div className="truncate text-xs font-semibold text-[#172B45]">{p.title}</div>
                      <div className="text-[11px] text-[#758397]">
                        {p.locality}, {p.city}
                      </div>
                      <div className="mt-0.5 text-xs font-bold text-[#078C91]">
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
            <div className="rounded-xl border border-[#E7ECF2] bg-white p-5">
              <h3 className="font-display text-sm font-semibold text-[#172B45]">
                Linked Deals ({relatedDeals.length})
              </h3>
              <div className="mt-3 space-y-2.5">
                {relatedDeals.length === 0 ? (
                  <p className="text-xs text-[#758397]">No deals created yet.</p>
                ) : (
                  relatedDeals.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => navigate(`/deals/${d.id}`)}
                      className="flex w-full items-center justify-between rounded-lg border border-[#E7ECF2] p-2.5 text-left hover:bg-[#F5F7FA]"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-xs font-semibold text-[#172B45]">{d.title}</div>
                        <div className="text-[11px] text-[#758397]">{d.stage}</div>
                      </div>
                      <span className="text-xs font-bold text-[#102B46]">
                        {formatINRCompact(d.value)}
                      </span>
                    </button>
                  ))
                )}
              </div>
            </div>

            <div className="rounded-xl border border-[#E7ECF2] bg-white p-5">
              <h3 className="font-display text-sm font-semibold text-[#172B45]">
                Site Visits ({relatedVisits.length})
              </h3>
              <div className="mt-3 space-y-2.5">
                {relatedVisits.length === 0 ? (
                  <p className="text-xs text-[#758397]">No site visits scheduled.</p>
                ) : (
                  relatedVisits.map((v) => (
                    <div
                      key={v.id}
                      className="flex items-center justify-between rounded-lg border border-[#E7ECF2] p-2.5"
                    >
                      <div>
                        <div className="text-xs font-semibold text-[#172B45]">{v.title}</div>
                        <div className="text-[11px] text-[#758397]">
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
          <div className="rounded-xl border border-[#E7ECF2] bg-white p-5">
            <h3 className="font-display text-sm font-semibold text-[#172B45]">
              Activity History & Notes
            </h3>
            <form onSubmit={handleAddNote} className="mt-3 flex gap-2">
              <input
                type="text"
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="Log a call summary or customer requirement..."
                className="h-9 flex-1 rounded-lg border border-[#E7ECF2] px-3 text-xs focus:border-[#078C91] focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#078C91] px-3.5 text-xs font-semibold text-white hover:bg-[#06757a]"
              >
                <MessageSquarePlus className="h-3.5 w-3.5" />
                Log Note
              </button>
            </form>

            <div className="mt-4 divide-y divide-[#E7ECF2]">
              {leadActivities.length === 0 ? (
                <p className="py-4 text-xs text-[#758397]">No timeline entries logged yet.</p>
              ) : (
                leadActivities.map((act) => (
                  <div key={act.id} className="py-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#172B45]">{act.title}</span>
                      <span className="text-[11px] text-[#758397]">
                        {formatTimeAgo(act.timestamp)}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#758397]">{act.description}</p>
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
            <label className="mb-1 block text-xs font-semibold text-[#172B45]">Property</label>
            <select
              value={visitPropId}
              onChange={(e) => setVisitPropId(e.target.value)}
              className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
            >
              {properties.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title} — {p.city}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#172B45]">Date & Time</label>
            <input
              type="datetime-local"
              value={visitDate}
              onChange={(e) => setVisitDate(e.target.value)}
              className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setVisitOpen(false)}
              className="rounded-lg border border-[#E7ECF2] px-3.5 py-2 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#078C91] px-4 py-2 text-xs font-semibold text-white"
            >
              Confirm Visit
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
