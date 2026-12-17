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
        title="Agents & Sales Teams"
        breadcrumbs={[{ label: 'Business Network', to: '/dashboard' }, { label: 'Agents & Teams' }]}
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
            <div key={team.id} className="rounded-xl border border-[#E7ECF2] bg-white p-5 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#078C91]/10 text-[#078C91]">
                  <UsersRound className="h-4 w-4" />
                </div>
                <span className="rounded-md bg-[#F5F7FA] px-2 py-0.5 text-[11px] font-semibold text-[#102B46]">
                  {members.length} Members
                </span>
              </div>
              <div>
                <h3 className="font-display text-sm font-bold text-[#172B45]">{team.name}</h3>
                <p className="text-[11px] text-[#758397]">{team.region}</p>
              </div>
              <div className="text-xs text-[#758397]">
                Lead: <strong className="text-[#172B45]">{manager?.name || '—'}</strong>
              </div>
              <div>
                <div className="mb-1 flex justify-between text-[11px]">
                  <span className="text-[#758397]">
                    {formatINRCompact(achieved)} / {formatINRCompact(team.monthlyTarget)}
                  </span>
                  <span className="font-semibold text-[#078C91]">{pct}%</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#F0F3F7]">
                  <div className="h-full rounded-full bg-[#078C91]" style={{ width: `${pct}%` }} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Advisor Directory & Performance */}
      <div className="rounded-xl border border-[#E7ECF2] bg-white overflow-hidden">
        <div className="border-b border-[#E7ECF2] px-5 py-4 flex items-center gap-2">
          <Award className="h-4 w-4 text-[#078C91]" />
          <h2 className="font-display text-sm font-semibold text-[#172B45]">
            Advisor Workload & Closed Revenue
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-[13px]">
            <thead>
              <tr className="border-b border-[#E7ECF2] bg-[#F5F7FA]/80 text-[11px] font-semibold uppercase tracking-wider text-[#758397]">
                <th className="px-4 py-3">Advisor</th>
                <th className="px-4 py-3">Role / Team</th>
                <th className="px-4 py-3 text-right">Assigned Leads</th>
                <th className="px-4 py-3 text-right">Site Visits</th>
                <th className="px-4 py-3 text-right">Open Deals</th>
                <th className="px-4 py-3 text-right">Closed Won Value</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7ECF2]">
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
                  <tr key={u.id} className="hover:bg-[#F5F7FA]/50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#102B46] text-[11px] font-bold text-white">
                          {getInitials(u.name)}
                        </div>
                        <div>
                          <div className="font-semibold text-[#172B45]">{u.name}</div>
                          <div className="text-[11px] text-[#758397]">{u.title}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-xs font-medium text-[#172B45]">{role?.name}</div>
                      <div className="text-[11px] text-[#758397]">{team?.name || '—'}</div>
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums font-medium">{leadCount}</td>
                    <td className="px-4 py-3 text-right tabular-nums font-medium">{visitCount}</td>
                    <td className="px-4 py-3 text-right tabular-nums font-medium">{openDeals}</td>
                    <td className="px-4 py-3 text-right tabular-nums font-bold text-[#102B46]">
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
