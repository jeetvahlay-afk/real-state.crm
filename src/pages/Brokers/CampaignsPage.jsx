import React, { useMemo, useState } from 'react';
import { CheckCircle2, PauseCircle, PlayCircle, Plus, Search } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/common/DataTable';
import RowActionsMenu from '../../components/common/RowActionsMenu';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import AccessRestricted from '../../components/common/AccessRestricted';
import { useCRM } from '../../context/CRMContext';
import { LEAD_SOURCES } from '../../constants/crmConfig';
import { formatINRCompact } from '../../utils/formatters';

export default function CampaignsPage() {
  const { campaigns = [], leads, can, createCampaign, updateCampaign } = useCRM();

  const [query, setQuery] = useState('');
  const [channelFilter, setChannelFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    name: '',
    channel: 'Meta Ads',
    sourceId: LEAD_SOURCES[0]?.id || 'src-web',
    budget: 300000,
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return campaigns.filter((c) => {
      const matchQ = !q || c.name.toLowerCase().includes(q) || c.channel.toLowerCase().includes(q);
      const matchC = channelFilter === 'All' || c.channel === channelFilter;
      const matchS = statusFilter === 'All' || c.status === statusFilter;
      return matchQ && matchC && matchS;
    });
  }, [campaigns, query, channelFilter, statusFilter]);

  if (!can('network', 'view')) {
    return <AccessRestricted />;
  }

  const handleCreate = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    createCampaign({ ...form, budget: Number(form.budget) || 0 });
    setModalOpen(false);
    setForm((f) => ({ ...f, name: '' }));
  };

  const columns = [
    {
      key: 'name',
      label: 'Campaign',
      sortable: true,
      render: (row) => <span className="font-semibold text-ink">{row.name}</span>,
    },
    { key: 'channel', label: 'Channel', sortable: true },
    {
      key: 'leadsCount',
      label: 'Leads',
      align: 'right',
      render: (row) => (
        <span className="font-semibold text-teal-600 tabular-nums">
          {leads.filter((l) => l.sourceId === row.sourceId).length}
        </span>
      ),
    },
    {
      key: 'budget',
      label: 'Budget',
      align: 'right',
      render: (row) => (
        <span className="font-semibold text-navy-900">{formatINRCompact(row.budget)}</span>
      ),
    },
    {
      key: 'spent',
      label: 'Spent',
      align: 'right',
      render: (row) => <span className="text-xs text-muted">{formatINRCompact(row.spent)}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (row) =>
        can('network', 'edit') && (
          <RowActionsMenu
            actions={[
              row.status === 'Active' && {
                label: 'Pause',
                icon: PauseCircle,
                variant: 'warning',
                onClick: () => updateCampaign(row.id, { status: 'Paused' }),
              },
              row.status === 'Paused' && {
                label: 'Resume',
                icon: PlayCircle,
                variant: 'teal',
                onClick: () => updateCampaign(row.id, { status: 'Active' }),
              },
              row.status !== 'Completed' && {
                label: 'Mark Completed',
                icon: CheckCircle2,
                variant: 'success',
                onClick: () => updateCampaign(row.id, { status: 'Completed' }),
              },
            ]}
          />
        ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Campaigns"
        actions={
          can('network', 'create') && (
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700"
            >
              <Plus className="h-4 w-4" />
              New Campaign
            </button>
          )
        }
      />

      <div className="grid grid-cols-1 gap-3 rounded-xl border border-edge bg-surface p-4 sm:grid-cols-4">
        <div className="relative sm:col-span-2">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search campaigns by name or channel..."
            className="h-9 w-full rounded-lg border border-edge bg-canvas/60 pl-9 pr-3 text-xs focus:border-teal-600 focus:bg-surface focus:outline-none"
          />
        </div>
        <select
          value={channelFilter}
          onChange={(e) => setChannelFilter(e.target.value)}
          className="h-9 rounded-lg border border-edge bg-canvas/60 px-3 text-xs font-medium"
        >
          <option value="All">All Channels</option>
          {['Meta Ads', 'Google Ads', '99acres', 'Magicbricks', 'Channel Partner'].map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-9 rounded-lg border border-edge bg-canvas/60 px-3 text-xs font-medium"
        >
          <option value="All">All Statuses</option>
          {['Active', 'Paused', 'Completed'].map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <DataTable data={filtered} columns={columns} />

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Launch Campaign">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold">Campaign Name *</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="h-9 w-full rounded-lg border border-edge px-3 text-sm"
            />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold">Channel</label>
              <select
                value={form.channel}
                onChange={(e) => setForm({ ...form, channel: e.target.value })}
                className="h-9 w-full rounded-lg border border-edge px-3 text-sm"
              >
                {['Meta Ads', 'Google Ads', '99acres', 'Magicbricks', 'Channel Partner'].map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Budget (INR)</label>
              <input
                type="number"
                value={form.budget}
                onChange={(e) => setForm({ ...form, budget: e.target.value })}
                className="h-9 w-full rounded-lg border border-edge px-3 text-sm"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-lg border border-edge px-4 py-2 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white"
            >
              Save Campaign
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
