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
        title={`My Workspace — ${activeUser?.name}`}
        breadcrumbs={[{ label: 'Workspace', to: '/dashboard' }, { label: 'My Workspace' }]}
        actions={
          <button
            type="button"
            onClick={() => navigate('/leads?create=1')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#078C91] px-4 py-2 text-xs font-semibold text-white hover:bg-[#06757a]"
          >
            <UserPlus className="h-4 w-4" />
            Add Lead
          </button>
        }
      />

      {/* Quick Summary Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[#E7ECF2] bg-white p-4">
          <div className="text-xs font-medium text-[#758397]">Pending Follow-ups</div>
          <div className="mt-2 font-display text-2xl font-bold text-[#172B45]">
            {pendingTasks.length}
          </div>
          <div className="mt-1 text-[11px] text-[#F2A23A] font-medium">Action needed today</div>
        </div>
        <div className="rounded-xl border border-[#E7ECF2] bg-white p-4">
          <div className="text-xs font-medium text-[#758397]">Open Leads in Queue</div>
          <div className="mt-2 font-display text-2xl font-bold text-[#172B45]">
            {leads.filter((l) => l.status !== 'Converted' && l.status !== 'Lost').length}
          </div>
          <div className="mt-1 text-[11px] text-[#078C91] font-medium">Active inquiries</div>
        </div>
        <div className="rounded-xl border border-[#E7ECF2] bg-white p-4">
          <div className="text-xs font-medium text-[#758397]">Upcoming Site Visits</div>
          <div className="mt-2 font-display text-2xl font-bold text-[#172B45]">
            {upcomingVisits.length}
          </div>
          <div className="mt-1 text-[11px] text-[#27A66A] font-medium">Confirmed & scheduled</div>
        </div>
        <div className="rounded-xl border border-[#E7ECF2] bg-white p-4">
          <div className="text-xs font-medium text-[#758397]">Active Deal Value</div>
          <div className="mt-2 font-display text-2xl font-bold text-[#172B45] tabular-nums">
            {formatINRCompact(
              deals
                .filter((d) => d.stage !== 'Closed Won' && d.stage !== 'Closed Lost')
                .reduce((s, d) => s + d.value, 0)
            )}
          </div>
          <div className="mt-1 text-[11px] text-[#758397]">Weighted open pipeline</div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Pending Tasks & Follow-ups */}
        <div className="lg:col-span-6 rounded-xl border border-[#E7ECF2] bg-white p-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#078C91]" />
              <h2 className="font-display text-sm font-semibold text-[#172B45]">
                Today&apos;s Tasks & Follow-ups
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/follow-ups')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#078C91] hover:underline"
            >
              All Follow-ups <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="divide-y divide-[#E7ECF2]">
            {pendingTasks.length === 0 ? (
              <p className="py-8 text-center text-xs text-[#758397]">
                All scheduled follow-ups are completed.
              </p>
            ) : (
              pendingTasks.map((task) => (
                <div key={task.id} className="flex items-start justify-between gap-3 py-3">
                  <div className="flex items-start gap-3">
                    <button
                      type="button"
                      onClick={() => toggleActivityComplete(task.id)}
                      className="mt-0.5 rounded-full p-0.5 text-[#758397] hover:text-[#27A66A]"
                      title="Mark completed"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                    </button>
                    <div>
                      <div className="text-xs font-semibold text-[#172B45]">{task.title}</div>
                      <div className="mt-0.5 text-[11px] text-[#758397]">{task.description}</div>
                    </div>
                  </div>
                  <span className="shrink-0 text-[11px] font-medium text-[#F2A23A]">
                    {task.dueAt ? formatRelativeSchedule(task.dueAt) : 'Today'}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Upcoming Site Visits */}
        <div className="lg:col-span-6 rounded-xl border border-[#E7ECF2] bg-white p-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CalendarClock className="h-4 w-4 text-[#078C91]" />
              <h2 className="font-display text-sm font-semibold text-[#172B45]">
                Scheduled Visits & Meetings
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/site-visits')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#078C91] hover:underline"
            >
              Manage Visits <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="divide-y divide-[#E7ECF2]">
            {upcomingVisits.slice(0, 5).map((visit) => (
              <div key={visit.id} className="flex items-center justify-between gap-3 py-3">
                <div>
                  <div className="text-xs font-semibold text-[#172B45]">{visit.title}</div>
                  <div className="mt-0.5 text-[11px] text-[#758397]">
                    {formatRelativeSchedule(visit.scheduledAt)} · {visit.location}
                  </div>
                </div>
                <StatusBadge status={visit.status} />
              </div>
            ))}
          </div>
        </div>

        {/* Priority Leads */}
        <div className="lg:col-span-6 rounded-xl border border-[#E7ECF2] bg-white p-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <PhoneCall className="h-4 w-4 text-[#078C91]" />
              <h2 className="font-display text-sm font-semibold text-[#172B45]">
                Active Lead Queue
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/leads')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#078C91] hover:underline"
            >
              View All <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="divide-y divide-[#E7ECF2]">
            {myLeads.map((lead) => (
              <button
                key={lead.id}
                type="button"
                onClick={() => navigate(`/leads/${lead.id}`)}
                className="flex w-full items-center justify-between gap-3 py-2.5 text-left hover:bg-[#F5F7FA]/70 rounded-lg px-2 -mx-2 transition-colors"
              >
                <div>
                  <div className="text-xs font-semibold text-[#172B45]">{lead.name}</div>
                  <div className="text-[11px] text-[#758397]">
                    {lead.preferredLocations.join(', ')} · {formatINRCompact(lead.budgetMax)}
                  </div>
                </div>
                <StatusBadge status={lead.status} />
              </button>
            ))}
          </div>
        </div>

        {/* Active Deals */}
        <div className="lg:col-span-6 rounded-xl border border-[#E7ECF2] bg-white p-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Handshake className="h-4 w-4 text-[#078C91]" />
              <h2 className="font-display text-sm font-semibold text-[#172B45]">
                Active Deals in Motion
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/pipeline')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#078C91] hover:underline"
            >
              Pipeline Board <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="divide-y divide-[#E7ECF2]">
            {myDeals.map((deal) => (
              <button
                key={deal.id}
                type="button"
                onClick={() => navigate(`/deals/${deal.id}`)}
                className="flex w-full items-center justify-between gap-3 py-2.5 text-left hover:bg-[#F5F7FA]/70 rounded-lg px-2 -mx-2 transition-colors"
              >
                <div className="min-w-0">
                  <div className="truncate text-xs font-semibold text-[#172B45]">{deal.title}</div>
                  <div className="text-[11px] text-[#758397]">
                    {deal.stage} · {formatINRCompact(deal.value)}
                  </div>
                </div>
                <span className="shrink-0 text-xs font-semibold text-[#078C91] tabular-nums">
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
