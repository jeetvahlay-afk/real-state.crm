import React, { useMemo, useState } from 'react';
import { Award, Search, UsersRound } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';
import AccessRestricted from '../../components/common/AccessRestricted';
import { useCRM } from '../../context/CRMContext';
import { formatINRCompact, getInitials } from '../../utils/formatters';

export default function AgentsPage() {
  const { users, teams, roles, leads, deals, siteVisits, can } = useCRM();
  const [query, setQuery] = useState('');
  const [teamFilter, setTeamFilter] = useState('All');
  const [roleFilter, setRoleFilter] = useState('All');

  const filteredUsers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users.filter((u) => {
      const matchQ =
        !q ||
        u.name.toLowerCase().includes(q) ||
        (u.title || '').toLowerCase().includes(q);
      const matchT = teamFilter === 'All' || u.teamId === teamFilter;
      const matchR = roleFilter === 'All' || u.roleId === roleFilter;
      return matchQ && matchT && matchR;
    });
  }, [users, query, teamFilter, roleFilter]);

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
      <div className="rounded-xl border border-edge bg-surface overflow-hidden">
        <div className="border-b border-edge px-5 py-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <Award className="h-4 w-4 text-teal-600" />
            <h2 className="font-display text-sm font-semibold text-ink">
              Advisor Workload &amp; Closed Revenue
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search advisor..."
                className="h-8 w-44 rounded-lg border border-edge bg-canvas/60 pl-8 pr-3 text-xs focus:border-teal-600 focus:bg-surface focus:outline-none"
              />
            </div>
            <select
              value={teamFilter}
              onChange={(e) => setTeamFilter(e.target.value)}
              className="h-8 rounded-lg border border-edge bg-canvas/60 px-2.5 text-xs font-medium"
            >
              <option value="All">All Teams</option>
              {teams.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="h-8 rounded-lg border border-edge bg-canvas/60 px-2.5 text-xs font-medium"
            >
              <option value="All">All Roles</option>
              {roles.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>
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
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-xs text-muted">
                    No advisors match your filters.{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setQuery('');
                        setTeamFilter('All');
                        setRoleFilter('All');
                      }}
                      className="ml-1 font-semibold text-teal-600 hover:underline"
                    >
                      Reset
                    </button>
                  </td>
                </tr>
              ) : (
                filteredUsers.map((u) => {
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
              }))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
