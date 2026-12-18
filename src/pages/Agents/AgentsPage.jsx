import React from 'react';
import { Award, UsersRound } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';
import AccessRestricted from '../../components/common/AccessRestricted';
import { useCRM } from '../../context/CRMContext';
import { formatINRCompact, getInitials } from '../../utils/formatters';

export default function AgentsPage() {
  const { users, teams, roles, leads, deals, siteVisits, can } = useCRM();

  if (!can('network', 'view')) {
    return <AccessRestricted moduleName="Agents & Teams" />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Agents & Teams"
        badge={`${users.length} advisors`}
      />

      {/* Regional Teams */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {teams.map((team) => {
          const manager = users.find((u) => u.id === team.managerId);
          const members = users.filter((u) => u.teamId === team.id);
          const teamDeals = deals.filter(
            (d) =>
              d.stage === 'Closed Won' &&
              members.some((m) => m.id === d.assignedAgentId)
          );
          const achieved = teamDeals.reduce((s, d) => s + d.value, 0);
          const pct = team.monthlyTarget
            ? Math.min(100, Math.round((achieved / team.monthlyTarget) * 100))
            : 0;

          return (
            <div key={team.id} className="rounded-xl border border-edge bg-white p-5 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-600/10 text-teal-600">
                  <UsersRound className="h-4 w-4" />
                </div>
                <span className="rounded-md bg-canvas px-2 py-0.5 text-[11px] font-semibold text-navy-900">
                  {members.length} Members
                </span>
              </div>
              <div>
                <h3 className="font-display text-sm font-bold text-ink">{team.name}</h3>
                <p className="text-[11px] text-muted">{team.region}</p>
              </div>
              <div className="text-xs text-muted">
                Lead: <strong className="text-ink">{manager?.name || '-'}</strong>
              </div>
              <div>
                <div className="mb-1 flex justify-between text-[11px]">
                  <span className="text-muted">
                    {formatINRCompact(achieved)} / {formatINRCompact(team.monthlyTarget)}
                  </span>
                  <span className="font-semibold text-teal-600">{pct}%</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-canvas-alt">
                  <div className="h-full rounded-full bg-teal-600" style={{ width: `${pct}%` }} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Advisor Directory & Performance */}
      <div className="rounded-xl border border-edge bg-white overflow-hidden">
        <div className="border-b border-edge px-5 py-4 flex items-center gap-2">
          <Award className="h-4 w-4 text-teal-600" />
          <h2 className="font-display text-sm font-semibold text-ink">
            Advisor Workload & Closed Revenue
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-[13px]">
            <thead>
              <tr className="border-b border-edge bg-canvas/80 text-[11px] font-semibold uppercase tracking-wider text-muted">
                <th className="px-4 py-3">Advisor</th>
                <th className="px-4 py-3">Role / Team</th>
                <th className="px-4 py-3 text-right">Assigned Leads</th>
                <th className="px-4 py-3 text-right">Site Visits</th>
                <th className="px-4 py-3 text-right">Open Deals</th>
                <th className="px-4 py-3 text-right">Closed Won Value</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-edge">
              {users.map((u) => {
                const role = roles.find((r) => r.id === u.roleId);
                const team = teams.find((t) => t.id === u.teamId);
                const leadCount = leads.filter((l) => l.assignedAgentId === u.id).length;
                const visitCount = siteVisits.filter((v) => v.agentId === u.id).length;
                const openDeals = deals.filter(
                  (d) =>
                    d.assignedAgentId === u.id &&
                    d.stage !== 'Closed Won' &&
                    d.stage !== 'Closed Lost'
                ).length;
                const wonVal = deals
                  .filter((d) => d.assignedAgentId === u.id && d.stage === 'Closed Won')
                  .reduce((s, d) => s + d.value, 0);

                return (
                  <tr key={u.id} className="hover:bg-canvas/50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-navy-900 text-[11px] font-bold text-white">
                          {getInitials(u.name)}
                        </div>
                        <div>
                          <div className="font-semibold text-ink">{u.name}</div>
                          <div className="text-[11px] text-muted">{u.title}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-xs font-medium text-ink">{role?.name}</div>
                      <div className="text-[11px] text-muted">{team?.name || '-'}</div>
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums font-medium">{leadCount}</td>
                    <td className="px-4 py-3 text-right tabular-nums font-medium">{visitCount}</td>
                    <td className="px-4 py-3 text-right tabular-nums font-medium">{openDeals}</td>
                    <td className="px-4 py-3 text-right tabular-nums font-bold text-navy-900">
                      {wonVal ? formatINRCompact(wonVal) : '₹0'}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={u.status} size="xs" />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
