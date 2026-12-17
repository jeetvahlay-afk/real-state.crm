import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Download } from 'lucide-react';
import toast from 'react-hot-toast';
import PageHeader from '../../components/common/PageHeader';
import AccessRestricted from '../../components/common/AccessRestricted';
import { useCRM } from '../../context/CRMContext';
import { CITIES, LEAD_SOURCES } from '../../constants/crmConfig';
import { exportToCsv } from '../../utils/csvExport';
import { formatINRCompact } from '../../utils/formatters';

const DONUT_COLORS = ['#078C91', '#2E7DDF', '#27A66A', '#F2A23A', '#7C5CFC', '#E45B5B'];

export default function ReportsPage() {
  const { leads, deals, properties, bookings, payments, users, siteVisits, can } = useCRM();
  const [cityFilter, setCityFilter] = useState('All');

  const filteredProps = useMemo(
    () => (cityFilter === 'All' ? properties : properties.filter((p) => p.city === cityFilter)),
    [properties, cityFilter]
  );

  const leadsBySource = useMemo(() => {
    return LEAD_SOURCES.map((src) => {
      const matched = leads.filter((l) => l.sourceId === src.id);
      const converted = matched.filter((l) => l.status === 'Converted').length;
      return {
        name: src.name.replace(' Enquiry', '').replace(' Portal', ''),
        total: matched.length,
        converted,
      };
    }).filter((x) => x.total > 0);
  }, [leads]);

  const leadsByStatus = useMemo(() => {
    const counts = {};
    leads.forEach((l) => {
      counts[l.status] = (counts[l.status] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [leads]);

  const monthlyRevenueData = useMemo(() => {
    const closedTotal = deals
      .filter((d) => d.stage === 'Closed Won')
      .reduce((s, d) => s + d.value, 0);
    const collectedTotal = payments.reduce((s, p) => s + (Number(p.amount) || 0), 0);
    return [
      { month: 'Jul', closedCr: 1.8, collectedCr: 1.1 },
      { month: 'Aug', closedCr: 2.4, collectedCr: 1.6 },
      { month: 'Sep', closedCr: 3.1, collectedCr: 2.2 },
      { month: 'Oct', closedCr: 3.9, collectedCr: 2.7 },
      { month: 'Nov', closedCr: 4.4, collectedCr: 3.1 },
      {
        month: 'Dec',
        closedCr: Number((closedTotal / 10000000).toFixed(2)),
        collectedCr: Number((collectedTotal / 10000000).toFixed(2)),
      },
    ];
  }, [deals, payments]);

  const propertyByCity = useMemo(() => {
    return CITIES.map((city) => ({
      city,
      listings: filteredProps.filter((p) => p.city === city).length,
      available: filteredProps.filter((p) => p.city === city && p.status === 'Available').length,
    })).filter((c) => c.listings > 0);
  }, [filteredProps]);

  const agentPerformance = useMemo(() => {
    return users
      .filter((u) => deals.some((d) => d.assignedAgentId === u.id) || leads.some((l) => l.assignedAgentId === u.id))
      .map((u) => {
        const assignedLeads = leads.filter((l) => l.assignedAgentId === u.id).length;
        const visits = siteVisits.filter((v) => v.agentId === u.id).length;
        const wonDeals = deals.filter((d) => d.assignedAgentId === u.id && d.stage === 'Closed Won');
        const wonValue = wonDeals.reduce((s, d) => s + d.value, 0);
        return {
          id: u.id,
          name: u.name,
          title: u.title,
          assignedLeads,
          visits,
          wonCount: wonDeals.length,
          wonValue,
        };
      })
      .sort((a, b) => b.wonValue - a.wonValue);
  }, [users, leads, deals, siteVisits]);

  if (!can('reports', 'view')) {
    return <AccessRestricted moduleName="Reports & Analytics" />;
  }

  const handleExportSummary = () => {
    const ok = exportToCsv('agent-performance-report.csv', agentPerformance, [
      { key: 'name', label: 'Advisor' },
      { key: 'title', label: 'Role' },
      { key: 'assignedLeads', label: 'Assigned Leads' },
      { key: 'visits', label: 'Site Visits' },
      { key: 'wonCount', label: 'Closed Won Deals' },
      { key: 'wonValue', label: 'Closed Won Value (INR)' },
    ]);
    if (ok) toast.success('Analytics summary exported to CSV');
  };

  const closedRevenue = deals
    .filter((d) => d.stage === 'Closed Won')
    .reduce((s, d) => s + d.value, 0);
  const collected = payments.reduce((s, p) => s + (Number(p.amount) || 0), 0);
  const leadConvPct = leads.length
    ? Math.round((leads.filter((l) => l.status === 'Converted').length / leads.length) * 100)
    : 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports & Business Analytics"
        breadcrumbs={[{ label: 'Management', to: '/dashboard' }, { label: 'Reports & Analytics' }]}
        actions={
          <>
            <select
              value={cityFilter}
              onChange={(e) => setCityFilter(e.target.value)}
              className="h-9 rounded-lg border border-[#E7ECF2] bg-white px-3 text-xs font-semibold text-[#172B45]"
            >
              <option value="All">All Cities</option>
              {CITIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            {can('reports', 'export') && (
              <button
                type="button"
                onClick={handleExportSummary}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#078C91] px-4 py-2 text-xs font-semibold text-white hover:bg-[#06757a]"
              >
                <Download className="h-4 w-4" />
                Export CSV
              </button>
            )}
          </>
        }
      />

      {/* Executive Summary Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[#E7ECF2] bg-white p-4">
          <div className="text-xs text-[#758397]">Closed Won Deal Volume</div>
          <div className="mt-1.5 font-display text-2xl font-bold text-[#102B46] tabular-nums">
            {formatINRCompact(closedRevenue)}
          </div>
          <div className="mt-1 text-[11px] text-[#27A66A]">
            Across {deals.filter((d) => d.stage === 'Closed Won').length} closed deals
          </div>
        </div>
        <div className="rounded-xl border border-[#E7ECF2] bg-white p-4">
          <div className="text-xs text-[#758397]">Collections Recorded</div>
          <div className="mt-1.5 font-display text-2xl font-bold text-[#078C91] tabular-nums">
            {formatINRCompact(collected)}
          </div>
          <div className="mt-1 text-[11px] text-[#758397]">
            From {bookings.length} confirmed bookings
          </div>
        </div>
        <div className="rounded-xl border border-[#E7ECF2] bg-white p-4">
          <div className="text-xs text-[#758397]">Lead-to-Deal Conversion</div>
          <div className="mt-1.5 font-display text-2xl font-bold text-[#172B45] tabular-nums">
            {leadConvPct}%
          </div>
          <div className="mt-1 text-[11px] text-[#758397]">
            {leads.filter((l) => l.status === 'Converted').length} of {leads.length} total leads
          </div>
        </div>
        <div className="rounded-xl border border-[#E7ECF2] bg-white p-4">
          <div className="text-xs text-[#758397]">Site Visits Completed</div>
          <div className="mt-1.5 font-display text-2xl font-bold text-[#172B45] tabular-nums">
            {siteVisits.filter((v) => v.status === 'Completed').length} / {siteVisits.length}
          </div>
          <div className="mt-1 text-[11px] text-[#758397]">Scheduled & completed tours</div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Monthly Revenue & Collection Trend */}
        <div className="lg:col-span-7 rounded-xl border border-[#E7ECF2] bg-white p-5">
          <h3 className="font-display text-sm font-semibold text-[#172B45]">
            Monthly Closed Value vs Collections (₹ Cr)
          </h3>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyRevenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E7ECF2" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#758397' }} />
                <YAxis tick={{ fontSize: 12, fill: '#758397' }} unit=" Cr" />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="closedCr"
                  name="Closed Deals (Cr)"
                  stroke="#102B46"
                  strokeWidth={2.5}
                  dot={{ r: 4 }}
                />
                <Line
                  type="monotone"
                  dataKey="collectedCr"
                  name="Collections (Cr)"
                  stroke="#078C91"
                  strokeWidth={2.5}
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Lead Status Donut */}
        <div className="lg:col-span-5 rounded-xl border border-[#E7ECF2] bg-white p-5">
          <h3 className="font-display text-sm font-semibold text-[#172B45]">
            Lead Funnel Breakdown
          </h3>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={leadsByStatus}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={84}
                  paddingAngle={3}
                >
                  {leadsByStatus.map((entry, idx) => (
                    <Cell key={entry.name} fill={DONUT_COLORS[idx % DONUT_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Lead Source Analysis */}
        <div className="lg:col-span-6 rounded-xl border border-[#E7ECF2] bg-white p-5">
          <h3 className="font-display text-sm font-semibold text-[#172B45]">
            Lead Source Performance
          </h3>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={leadsBySource}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E7ECF2" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#758397' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#758397' }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="total" name="Total Leads" fill="#102B46" radius={[4, 4, 0, 0]} />
                <Bar dataKey="converted" name="Converted" fill="#078C91" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* City Inventory Performance */}
        <div className="lg:col-span-6 rounded-xl border border-[#E7ECF2] bg-white p-5">
          <h3 className="font-display text-sm font-semibold text-[#172B45]">
            Property Inventory by City
          </h3>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={propertyByCity}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E7ECF2" />
                <XAxis dataKey="city" tick={{ fontSize: 11, fill: '#758397' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#758397' }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="listings" name="Total Listings" fill="#2E7DDF" radius={[4, 4, 0, 0]} />
                <Bar dataKey="available" name="Available" fill="#27A66A" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Agent Performance Table */}
      <div className="rounded-xl border border-[#E7ECF2] bg-white overflow-hidden">
        <div className="border-b border-[#E7ECF2] px-5 py-4">
          <h3 className="font-display text-sm font-semibold text-[#172B45]">
            Advisor Performance Scorecard
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-[13px]">
            <thead>
              <tr className="border-b border-[#E7ECF2] bg-[#F5F7FA]/80 text-[11px] font-semibold uppercase text-[#758397]">
                <th className="px-4 py-3">Advisor</th>
                <th className="px-4 py-3 text-right">Assigned Leads</th>
                <th className="px-4 py-3 text-right">Site Visits</th>
                <th className="px-4 py-3 text-right">Closed Won Deals</th>
                <th className="px-4 py-3 text-right">Closed Won Value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7ECF2]">
              {agentPerformance.map((row) => (
                <tr key={row.id} className="hover:bg-[#F5F7FA]/50">
                  <td className="px-4 py-3">
                    <div className="font-semibold text-[#172B45]">{row.name}</div>
                    <div className="text-[11px] text-[#758397]">{row.title}</div>
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">{row.assignedLeads}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{row.visits}</td>
                  <td className="px-4 py-3 text-right tabular-nums font-medium">{row.wonCount}</td>
                  <td className="px-4 py-3 text-right tabular-nums font-bold text-[#102B46]">
                    {row.wonValue ? formatINRCompact(row.wonValue) : '₹0'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
