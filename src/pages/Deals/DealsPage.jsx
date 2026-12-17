import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, GitBranch, Plus, Search, Trash2 } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import AccessRestricted from '../../components/common/AccessRestricted';
import { useCRM } from '../../context/CRMContext';
import { DEAL_STAGES } from '../../constants/crmConfig';
import { formatDate, formatINRCompact } from '../../utils/formatters';

export default function DealsPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    deals,
    contacts,
    properties,
    users,
    can,
    createDeal,
    deleteDeal,
  } = useCRM();

  const [query, setQuery] = useState('');
  const [stageFilter, setStageFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [form, setForm] = useState({
    title: '',
    contactId: contacts[0]?.id || '',
    propertyId: properties[0]?.id || '',
    assignedAgentId: users[2]?.id || users[0]?.id || '',
    stage: 'New Leads',
    value: properties[0]?.price || 15000000,
    expectedCloseDate: '2027-01-31',
    notes: '',
  });

  useEffect(() => {
    if (searchParams.get('create') === '1') {
      setModalOpen(true);
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return deals.filter((d) => {
      if (stageFilter !== 'All' && d.stage !== stageFilter) return false;
      if (!q) return true;
      const contact = contacts.find((c) => c.id === d.contactId);
      return (
        d.title.toLowerCase().includes(q) ||
        d.code.toLowerCase().includes(q) ||
        (contact?.name || '').toLowerCase().includes(q)
      );
    });
  }, [deals, contacts, query, stageFilter]);

  if (!can('deals', 'view')) {
    return <AccessRestricted moduleName="Deals" />;
  }

  const handleCreate = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    createDeal({
      ...form,
      value: Number(form.value) || 0,
    });
    setModalOpen(false);
    setForm((f) => ({ ...f, title: '', notes: '' }));
  };

  const columns = [
    {
      key: 'title',
      label: 'Deal Opportunity',
      sortable: true,
      render: (row) => (
        <div>
          <div className="font-semibold text-[#172B45]">{row.title}</div>
          <div className="text-[11px] text-[#758397]">{row.code}</div>
        </div>
      ),
    },
    {
      key: 'contactId',
      label: 'Customer',
      render: (row) => {
        const contact = contacts.find((c) => c.id === row.contactId);
        return <span className="text-xs font-medium text-[#172B45]">{contact?.name || '—'}</span>;
      },
    },
    {
      key: 'propertyId',
      label: 'Property',
      render: (row) => {
        const prop = properties.find((p) => p.id === row.propertyId);
        return (
          <span className="text-xs text-[#758397]">
            {prop ? `${prop.title} (${prop.city})` : '—'}
          </span>
        );
      },
    },
    {
      key: 'value',
      label: 'Deal Value',
      sortable: true,
      align: 'right',
      render: (row) => (
        <span className="font-semibold text-[#102B46]">{formatINRCompact(row.value)}</span>
      ),
    },
    {
      key: 'stage',
      label: 'Stage',
      sortable: true,
      render: (row) => <StatusBadge status={row.stage} />,
    },
    {
      key: 'probability',
      label: 'Prob.',
      sortable: true,
      align: 'right',
      render: (row) => <span className="text-xs font-semibold text-[#078C91]">{row.probability}%</span>,
    },
    {
      key: 'expectedCloseDate',
      label: 'Target Close',
      sortable: true,
      render: (row) => <span className="text-xs text-[#758397]">{formatDate(row.expectedCloseDate)}</span>,
    },
    {
      key: 'assignedAgentId',
      label: 'Advisor',
      render: (row) => {
        const agent = users.find((u) => u.id === row.assignedAgentId);
        return <span className="text-xs text-[#172B45]">{agent?.name || '—'}</span>;
      },
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (row) => (
        <div className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={() => navigate(`/deals/${row.id}`)}
            className="rounded-md p-1.5 text-[#758397] hover:bg-[#F5F7FA] hover:text-[#078C91]"
          >
            <Eye className="h-4 w-4" />
          </button>
          {can('deals', 'delete') && (
            <button
              type="button"
              onClick={() => setDeleteTarget(row)}
              className="rounded-md p-1.5 text-[#758397] hover:bg-[#E45B5B]/10 hover:text-[#E45B5B]"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Deals Management"
        breadcrumbs={[{ label: 'Sales & Relationships', to: '/dashboard' }, { label: 'Deals' }]}
        actions={
          <>
            <button
              type="button"
              onClick={() => navigate('/pipeline')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E7ECF2] bg-white px-3.5 py-2 text-xs font-semibold text-[#172B45] hover:bg-[#F5F7FA]"
            >
              <GitBranch className="h-3.5 w-3.5 text-[#078C91]" />
              Kanban Board
            </button>
            {can('deals', 'create') && (
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#078C91] px-4 py-2 text-xs font-semibold text-white hover:bg-[#06757a]"
              >
                <Plus className="h-4 w-4" />
                Create Deal
              </button>
            )}
          </>
        }
      />

      <div className="flex flex-col gap-3 rounded-xl border border-[#E7ECF2] bg-white p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#758397]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search deals by title, code, or customer..."
            className="h-9 w-full rounded-lg border border-[#E7ECF2] bg-[#F5F7FA]/60 pl-9 pr-3 text-xs focus:border-[#078C91] focus:bg-white focus:outline-none"
          />
        </div>
        <select
          value={stageFilter}
          onChange={(e) => setStageFilter(e.target.value)}
          className="h-9 rounded-lg border border-[#E7ECF2] px-3 text-xs text-[#172B45]"
        >
          <option value="All">All Stages</option>
          {DEAL_STAGES.map((s) => (
            <option key={s.id} value={s.id}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      <DataTable
        data={filtered}
        columns={columns}
        onRowClick={(row) => navigate(`/deals/${row.id}`)}
      />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Create New Deal"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold">Deal Title *</label>
            <input
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g., Luxury Villa — Priya Patel"
              className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
            />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold">Customer</label>
              <select
                value={form.contactId}
                onChange={(e) => setForm({ ...form, contactId: e.target.value })}
                className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
              >
                {contacts.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Property</label>
              <select
                value={form.propertyId}
                onChange={(e) => {
                  const p = properties.find((x) => x.id === e.target.value);
                  setForm({
                    ...form,
                    propertyId: e.target.value,
                    value: p?.price || form.value,
                  });
                }}
                className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
              >
                {properties.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title} ({p.city})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Deal Value (INR)</label>
              <input
                type="number"
                required
                value={form.value}
                onChange={(e) => setForm({ ...form, value: e.target.value })}
                className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Stage</label>
              <select
                value={form.stage}
                onChange={(e) => setForm({ ...form, stage: e.target.value })}
                className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
              >
                {DEAL_STAGES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Assigned Agent</label>
              <select
                value={form.assignedAgentId}
                onChange={(e) => setForm({ ...form, assignedAgentId: e.target.value })}
                className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
              >
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Expected Close Date</label>
              <input
                type="date"
                value={form.expectedCloseDate}
                onChange={(e) => setForm({ ...form, expectedCloseDate: e.target.value })}
                className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Negotiation Notes</label>
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="w-full rounded-lg border border-[#E7ECF2] p-3 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-lg border border-[#E7ECF2] px-4 py-2 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#078C91] px-4 py-2 text-xs font-semibold text-white"
            >
              Create Deal
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteDeal(deleteTarget.id)}
        title="Delete Deal"
        message={`Delete deal "${deleteTarget?.title}"?`}
      />
    </div>
  );
}
