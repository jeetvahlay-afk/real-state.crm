import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Clock,
  Handshake,
  PhoneCall,
  UserPlus,
} from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';
import { useCRM } from '../../context/CRMContext';
import { formatINRCompact, formatRelativeSchedule } from '../../utils/formatters';

export default function WorkspacePage() {
  const navigate = useNavigate();
  const {
    activeUser,
    leads,
    deals,
    siteVisits,
    activities,
    toggleActivityComplete,
  } = useCRM();

  const myLeads = leads.filter(
    (l) => l.status !== 'Converted' && l.status !== 'Lost'
  ).slice(0, 5);

  const myDeals = deals.filter(
    (d) => d.stage !== 'Closed Won' && d.stage !== 'Closed Lost'
  ).slice(0, 5);

  const pendingTasks = activities.filter((a) => !a.completed);
  const upcomingVisits = siteVisits.filter(
    (v) => v.status === 'Scheduled' || v.status === 'Confirmed'
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Workspace: ${activeUser?.name}`}
        badge={`${pendingTasks.length} pending`}
        actions={
          <button
            type="button"
            onClick={() => navigate('/leads?create=1')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700"
          >
            <UserPlus className="h-4 w-4" />
            Add Lead
          </button>
        }
      />

      {/* Quick Summary Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-edge bg-white p-4">
          <div className="text-xs font-medium text-muted">Pending Follow-ups</div>
          <div className="mt-1.5 font-display text-2xl font-bold text-ink tabular-nums">
            {pendingTasks.length}
          </div>
        </div>
        <div className="rounded-xl border border-edge bg-white p-4">
          <div className="text-xs font-medium text-muted">Open Leads in Queue</div>
          <div className="mt-1.5 font-display text-2xl font-bold text-ink tabular-nums">
            {leads.filter((l) => l.status !== 'Converted' && l.status !== 'Lost').length}
          </div>
        </div>
        <div className="rounded-xl border border-edge bg-white p-4">
          <div className="text-xs font-medium text-muted">Upcoming Site Visits</div>
          <div className="mt-1.5 font-display text-2xl font-bold text-ink tabular-nums">
            {upcomingVisits.length}
          </div>
        </div>
        <div className="rounded-xl border border-edge bg-white p-4">
          <div className="text-xs font-medium text-muted">Active Deal Value</div>
          <div className="mt-1.5 font-display text-2xl font-bold text-ink tabular-nums">
            {formatINRCompact(
              deals
                .filter((d) => d.stage !== 'Closed Won' && d.stage !== 'Closed Lost')
                .reduce((s, d) => s + d.value, 0)
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Pending Tasks & Follow-ups */}
        <div className="lg:col-span-6 rounded-xl border border-edge bg-white p-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-teal-600" />
              <h2 className="font-display text-sm font-semibold text-ink">
                Today&apos;s Tasks & Follow-ups
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/follow-ups')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-teal-600 hover:underline"
            >
              All Follow-ups <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="divide-y divide-edge">
            {pendingTasks.length === 0 ? (
              <p className="py-8 text-center text-xs text-muted">
                All scheduled follow-ups are completed.
              </p>
            ) : (
              pendingTasks.map((task) => (
                <div key={task.id} className="flex items-start justify-between gap-3 py-3">
                  <div className="flex items-start gap-3">
                    <button
                      type="button"
                      onClick={() => toggleActivityComplete(task.id)}
                      className="mt-0.5 rounded-full p-0.5 text-muted hover:text-success"
                      title="Mark completed"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                    </button>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-ink">{task.title}</div>
                      {task.dueAt && (
                        <div className="mt-0.5 text-[11px] text-muted">
                          {formatRelativeSchedule(task.dueAt)}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Upcoming Site Visits */}
        <div className="lg:col-span-6 rounded-xl border border-edge bg-white p-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CalendarClock className="h-4 w-4 text-teal-600" />
              <h2 className="font-display text-sm font-semibold text-ink">
                Scheduled Visits & Meetings
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/site-visits')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-teal-600 hover:underline"
            >
              Manage Visits <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="divide-y divide-edge">
            {upcomingVisits.slice(0, 5).map((visit) => (
              <div key={visit.id} className="flex items-center justify-between gap-3 py-3">
                <div>
                  <div className="text-xs font-semibold text-ink">{visit.title}</div>
                  <div className="mt-0.5 text-[11px] text-muted">
                    {formatRelativeSchedule(visit.scheduledAt)} · {visit.location}
                  </div>
                </div>
                <StatusBadge status={visit.status} />
              </div>
            ))}
          </div>
        </div>

        {/* Priority Leads */}
        <div className="lg:col-span-6 rounded-xl border border-edge bg-white p-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <PhoneCall className="h-4 w-4 text-teal-600" />
              <h2 className="font-display text-sm font-semibold text-ink">
                Active Lead Queue
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/leads')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-teal-600 hover:underline"
            >
              View All <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="divide-y divide-edge">
            {myLeads.map((lead) => (
              <button
                key={lead.id}
                type="button"
                onClick={() => navigate(`/leads/${lead.id}`)}
                className="flex w-full items-center justify-between gap-3 py-2.5 text-left hover:bg-canvas/70 rounded-lg px-2 -mx-2 transition-colors"
              >
                <div>
                  <div className="text-xs font-semibold text-ink">{lead.name}</div>
                  <div className="text-[11px] text-muted">
                    {lead.preferredLocations.join(', ')} · {formatINRCompact(lead.budgetMax)}
                  </div>
                </div>
                <StatusBadge status={lead.status} />
              </button>
            ))}
          </div>
        </div>

        {/* Active Deals */}
        <div className="lg:col-span-6 rounded-xl border border-edge bg-white p-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Handshake className="h-4 w-4 text-teal-600" />
              <h2 className="font-display text-sm font-semibold text-ink">
                Active Deals in Motion
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/pipeline')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-teal-600 hover:underline"
            >
              Pipeline Board <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="divide-y divide-edge">
            {myDeals.map((deal) => (
              <button
                key={deal.id}
                type="button"
                onClick={() => navigate(`/deals/${deal.id}`)}
                className="flex w-full items-center justify-between gap-3 py-2.5 text-left hover:bg-canvas/70 rounded-lg px-2 -mx-2 transition-colors"
              >
                <div className="min-w-0">
                  <div className="truncate text-xs font-semibold text-ink">{deal.title}</div>
                  <div className="text-[11px] text-muted">
                    {deal.stage} · {formatINRCompact(deal.value)}
                  </div>
                </div>
                <span className="shrink-0 text-xs font-semibold text-teal-600 tabular-nums">
                  {deal.probability}%
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
