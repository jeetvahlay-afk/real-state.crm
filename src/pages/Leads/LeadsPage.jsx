import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import {
  ArrowRightLeft,
  Download,
  Edit2,
  Eye,
  Plus,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import toast from 'react-hot-toast';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/common/DataTable';
import RowActionsMenu from '../../components/common/RowActionsMenu';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import AccessRestricted from '../../components/common/AccessRestricted';
import { useCRM } from '../../context/CRMContext';
import {
  CITIES,
  LEAD_PRIORITIES,
  LEAD_SOURCES,
  LEAD_STATUSES,
  LEAD_TYPES,
  PROPERTY_TYPES,
} from '../../constants/crmConfig';
import { exportToCsv } from '../../utils/csvExport';
import { formatDate, formatINRCompact } from '../../utils/formatters';

export default function LeadsPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    leads,
    users,
    properties,
    can,
    createLead,
    updateLead,
    deleteLead,
    convertLead,
  } = useCRM();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [sourceFilter, setSourceFilter] = useState('All');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingLead, setEditingLead] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [importOpen, setImportOpen] = useState(false);
  const [csvCount, setCsvCount] = useState(0);
  const [csvRows, setCsvRows] = useState([]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  useEffect(() => {
    if (searchParams.get('create') === '1') {
      openCreateModal();
      setSearchParams({}, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const filteredLeads = useMemo(() => {
    const q = query.trim().toLowerCase();
    return leads.filter((l) => {
      if (statusFilter !== 'All' && l.status !== statusFilter) return false;
      if (priorityFilter !== 'All' && l.priority !== priorityFilter) return false;
      if (sourceFilter !== 'All' && l.sourceId !== sourceFilter) return false;
      if (!q) return true;
      return (
        l.name.toLowerCase().includes(q) ||
        l.phone.toLowerCase().includes(q) ||
        l.code.toLowerCase().includes(q) ||
        (l.email || '').toLowerCase().includes(q) ||
        l.preferredLocations.join(' ').toLowerCase().includes(q)
      );
    });
  }, [leads, query, statusFilter, priorityFilter, sourceFilter]);

  if (!can('leads', 'view')) {
    return <AccessRestricted moduleName="Leads" />;
  }

  function openCreateModal() {
    setEditingLead(null);
    reset({
      name: '',
      phone: '',
      email: '',
      leadType: 'Buyer',
      requirement: 'Buy',
      sourceId: LEAD_SOURCES[0].id,
      status: 'New',
      priority: 'High',
      score: 75,
      budgetMin: 10000000,
      budgetMax: 20000000,
      city: 'Ahmedabad',
      propertyType: 'Apartment',
      interestedPropertyId: properties[0]?.id || '',
      assignedAgentId: users[2]?.id || users[0]?.id || '',
      nextFollowUpAt: '2026-12-20T11:00',
      notes: '',
    });
    setModalOpen(true);
  }

  function openEditModal(lead) {
    setEditingLead(lead);
    reset({
      name: lead.name,
      phone: lead.phone,
      email: lead.email || '',
      leadType: lead.leadType || 'Buyer',
      requirement: lead.requirement || 'Buy',
      sourceId: lead.sourceId || LEAD_SOURCES[0].id,
      status: lead.status,
      priority: lead.priority,
      score: lead.score || 70,
      budgetMin: lead.budgetMin || 0,
      budgetMax: lead.budgetMax || 0,
      city: lead.preferredLocations?.[0] || 'Ahmedabad',
      propertyType: lead.propertyTypes?.[0] || 'Apartment',
      interestedPropertyId: lead.interestedPropertyIds?.[0] || '',
      assignedAgentId: lead.assignedAgentId || users[0]?.id,
      nextFollowUpAt: lead.nextFollowUpAt ? lead.nextFollowUpAt.slice(0, 16) : '',
      notes: lead.notes || '',
    });
    setModalOpen(true);
  }

  const onSubmit = (values) => {
    const payload = {
      name: values.name.trim(),
      phone: values.phone.trim(),
      email: values.email.trim(),
      leadType: values.leadType,
      requirement: values.requirement,
      sourceId: values.sourceId,
      status: values.status,
      priority: values.priority,
      score: Number(values.score) || 70,
      budgetMin: Number(values.budgetMin) || 0,
      budgetMax: Number(values.budgetMax) || 0,
      preferredLocations: values.city ? [values.city] : [],
      propertyTypes: values.propertyType ? [values.propertyType] : [],
      interestedPropertyIds: values.interestedPropertyId ? [values.interestedPropertyId] : [],
      assignedAgentId: values.assignedAgentId,
      nextFollowUpAt: values.nextFollowUpAt || '',
      notes: values.notes.trim(),
    };

    if (editingLead) {
      updateLead(editingLead.id, payload);
    } else {
      createLead(payload);
    }
    setModalOpen(false);
  };

  const handleExport = () => {
    const ok = exportToCsv('leads-export.csv', filteredLeads, [
      { key: 'code', label: 'Lead ID' },
      { key: 'name', label: 'Customer Name' },
      { key: 'phone', label: 'Phone' },
      { key: 'email', label: 'Email' },
      { key: 'status', label: 'Status' },
      { key: 'priority', label: 'Priority' },
      { key: 'score', label: 'Score' },
      { key: 'budgetMax', label: 'Max Budget (INR)' },
      { key: 'locations', label: 'Preferred Locations', accessor: (r) => r.preferredLocations.join('; ') },
    ]);
    if (ok) toast.success('Leads exported to CSV');
  };

  const columns = [
    {
      key: 'name',
      label: 'Lead',
      sortable: true,
      render: (row) => (
        <div>
          <div className="font-semibold text-ink">{row.name}</div>
          <div className="text-[11px] text-muted">{row.phone}</div>
        </div>
      ),
    },
    {
      key: 'requirement',
      label: 'Requirement',
      render: (row) => (
        <div>
          <div className="text-xs font-medium text-ink">
            {row.requirement} · {row.propertyTypes.join(', ') || 'Property'}
          </div>
          <div className="text-[11px] text-muted">{row.preferredLocations.join(', ')}</div>
        </div>
      ),
    },
    {
      key: 'budgetMax',
      label: 'Budget',
      sortable: true,
      align: 'right',
      render: (row) => (
        <span className="font-semibold text-navy-900">
          {row.budgetMax ? formatINRCompact(row.budgetMax) : '-'}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'assignedAgentId',
      label: 'Assigned Agent',
      render: (row) => {
        const agent = users.find((u) => u.id === row.assignedAgentId);
        return <span className="text-xs text-ink">{agent?.name || 'Unassigned'}</span>;
      },
    },
    {
      key: 'nextFollowUpAt',
      label: 'Next Follow-up',
      sortable: true,
      render: (row) => (
        <span className="text-xs text-muted">{formatDate(row.nextFollowUpAt)}</span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (row) => (
        <RowActionsMenu
          actions={[
            {
              label: 'View details',
              icon: Eye,
              variant: 'teal',
              onClick: () => navigate(`/leads/${row.id}`),
            },
            can('leads', 'edit') && {
              label: 'Edit lead',
              icon: Edit2,
              onClick: () => openEditModal(row),
            },
            row.status !== 'Converted' &&
              can('leads', 'edit') && {
                label: 'Convert to Deal',
                icon: ArrowRightLeft,
                variant: 'success',
                onClick: () => convertLead(row.id, { createDeal: true }),
              },
            can('leads', 'delete') && {
              label: 'Delete lead',
              icon: Trash2,
              variant: 'danger',
              onClick: () => setDeleteTarget(row),
            },
          ]}
        />
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Leads"
        badge={`${filteredLeads.length} of ${leads.length}`}
        actions={
          <>
            <button
              type="button"
              onClick={() => setImportOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-edge bg-white px-3.5 py-2 text-xs font-semibold text-ink hover:bg-canvas"
            >
              <Upload className="h-3.5 w-3.5" />
              Import
            </button>
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 rounded-lg border border-edge bg-white px-3.5 py-2 text-xs font-semibold text-ink hover:bg-canvas"
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </button>
            {can('leads', 'create') && (
              <button
                type="button"
                onClick={openCreateModal}
                className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700"
              >
                <Plus className="h-4 w-4" />
                Add Lead
              </button>
            )}
          </>
        }
      />

      {/* Filter Bar */}
      <div className="grid grid-cols-1 gap-3 rounded-xl border border-edge bg-white p-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
        <div className="relative sm:col-span-2 md:col-span-3 lg:col-span-2">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, phone, email, lead code, or location..."
            className="h-9 w-full rounded-lg border border-edge bg-canvas/60 pl-9 pr-3 text-xs text-ink focus:border-teal-600 focus:bg-white focus:outline-none"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-9 rounded-lg border border-edge bg-white px-3 text-xs text-ink focus:border-teal-600 focus:outline-none"
        >
          <option value="All">All Statuses</option>
          {LEAD_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="h-9 rounded-lg border border-edge bg-white px-3 text-xs text-ink focus:border-teal-600 focus:outline-none"
        >
          <option value="All">All Priorities</option>
          {LEAD_PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {p} Priority
            </option>
          ))}
        </select>

        <select
          value={sourceFilter}
          onChange={(e) => setSourceFilter(e.target.value)}
          className="h-9 rounded-lg border border-edge bg-white px-3 text-xs text-ink focus:border-teal-600 focus:outline-none"
        >
          <option value="All">All Sources</option>
          {LEAD_SOURCES.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </div>

      {/* Leads Table */}
      <DataTable
        data={filteredLeads}
        columns={columns}
        onRowClick={(row) => navigate(`/leads/${row.id}`)}
        emptyTitle="No leads match your filters"
        emptyAction={
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setStatusFilter('All');
              setPriorityFilter('All');
              setSourceFilter('All');
            }}
            className="rounded-lg border border-edge px-3.5 py-2 text-xs font-semibold text-ink"
          >
            Clear Filters
          </button>
        }
      />

      {/* Create / Edit Lead Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingLead ? `Edit Lead: ${editingLead.name}` : 'Create Lead'}
        size="lg"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink">
                Customer Name *
              </label>
              <input
                {...register('name', { required: 'Name is required' })}
                className="h-9 w-full rounded-lg border border-edge px-3 text-sm focus:border-teal-600 focus:outline-none"
              />
              {errors.name && <p className="mt-1 text-[11px] text-danger">{errors.name.message}</p>}
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-ink">
                Phone Number *
              </label>
              <input
                {...register('phone', { required: 'Phone is required' })}
                className="h-9 w-full rounded-lg border border-edge px-3 text-sm focus:border-teal-600 focus:outline-none"
              />
              {errors.phone && (
                <p className="mt-1 text-[11px] text-danger">{errors.phone.message}</p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-ink">Email</label>
              <input
                type="email"
                {...register('email')}
                className="h-9 w-full rounded-lg border border-edge px-3 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-ink">Lead Source</label>
              <select
                {...register('sourceId')}
                className="h-9 w-full rounded-lg border border-edge px-3 text-sm focus:border-teal-600 focus:outline-none"
              >
                {LEAD_SOURCES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-ink">Lead Type</label>
              <select
                {...register('leadType')}
                className="h-9 w-full rounded-lg border border-edge px-3 text-sm focus:border-teal-600 focus:outline-none"
              >
                {LEAD_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-ink">Requirement</label>
              <select
                {...register('requirement')}
                className="h-9 w-full rounded-lg border border-edge px-3 text-sm focus:border-teal-600 focus:outline-none"
              >
                <option value="Buy">Buy</option>
                <option value="Rent">Rent</option>
                <option value="Lease">Lease</option>
                <option value="Invest">Invest</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-ink">Status</label>
              <select
                {...register('status')}
                className="h-9 w-full rounded-lg border border-edge px-3 text-sm focus:border-teal-600 focus:outline-none"
              >
                {LEAD_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-ink">Priority</label>
              <select
                {...register('priority')}
                className="h-9 w-full rounded-lg border border-edge px-3 text-sm focus:border-teal-600 focus:outline-none"
              >
                {LEAD_PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-ink">
                Preferred City
              </label>
              <select
                {...register('city')}
                className="h-9 w-full rounded-lg border border-edge px-3 text-sm focus:border-teal-600 focus:outline-none"
              >
                {CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-ink">
                Property Type
              </label>
              <select
                {...register('propertyType')}
                className="h-9 w-full rounded-lg border border-edge px-3 text-sm focus:border-teal-600 focus:outline-none"
              >
                {PROPERTY_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-ink">
                Max Budget (INR)
              </label>
              <input
                type="number"
                {...register('budgetMax')}
                className="h-9 w-full rounded-lg border border-edge px-3 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-ink">
                Lead Score (0–100)
              </label>
              <input
                type="number"
                min="0"
                max="100"
                {...register('score')}
                className="h-9 w-full rounded-lg border border-edge px-3 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-ink">
                Interested Property
              </label>
              <select
                {...register('interestedPropertyId')}
                className="h-9 w-full rounded-lg border border-edge px-3 text-sm focus:border-teal-600 focus:outline-none"
              >
                <option value="">None selected</option>
                {properties.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title} ({p.city})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-ink">
                Assigned Agent
              </label>
              <select
                {...register('assignedAgentId')}
                className="h-9 w-full rounded-lg border border-edge px-3 text-sm focus:border-teal-600 focus:outline-none"
              >
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-ink">
                Next Follow-up Schedule
              </label>
              <input
                type="datetime-local"
                {...register('nextFollowUpAt')}
                className="h-9 w-full rounded-lg border border-edge px-3 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-ink">Notes</label>
              <textarea
                rows={3}
                {...register('notes')}
                className="w-full rounded-lg border border-edge p-3 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2.5 border-t border-edge pt-3">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-lg border border-edge px-4 py-2 text-xs font-semibold text-ink"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700"
            >
              {editingLead ? 'Save Changes' : 'Create Lead'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Real CSV Import Modal */}
      <Modal
        open={importOpen}
        onClose={() => {
          setImportOpen(false);
          setCsvRows([]);
          setCsvCount(0);
        }}
        title="Import Leads (CSV)"
        size="sm"
      >
        <div className="space-y-4">
          <div className="rounded-xl border border-dashed border-edge bg-canvas p-5 text-center">
            <input
              type="file"
              accept=".csv,text/csv"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = () => {
                  const text = String(reader.result || '');
                  const lines = text.split(/\r?\n/).filter((l) => l.trim());
                  const parsed = lines.slice(1).map((line) => {
                    const [name, phone, email, city, budget] = line.split(',').map((s) => (s || '').trim());
                    return { name, phone, email, city, budget: Number(budget) || 0 };
                  }).filter((r) => r.name && r.phone);
                  setCsvRows(parsed);
                  setCsvCount(parsed.length);
                };
                reader.readAsText(file);
              }}
              className="text-xs"
            />
            {csvCount > 0 && (
              <div className="mt-2 text-xs font-semibold text-teal-600">
                {csvCount} valid lead rows ready
              </div>
            )}
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setImportOpen(false)}
              className="rounded-lg border border-edge px-3.5 py-2 text-xs font-semibold text-ink"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={csvRows.length === 0}
              onClick={() => {
                csvRows.forEach((row) => {
                  createLead({
                    name: row.name,
                    phone: row.phone,
                    email: row.email || '',
                    leadType: 'Buyer',
                    requirement: 'Buy',
                    sourceId: LEAD_SOURCES[0].id,
                    status: 'New',
                    priority: 'Medium',
                    score: 70,
                    budgetMax: row.budget || 15000000,
                    preferredLocations: row.city ? [row.city] : ['Ahmedabad'],
                    propertyTypes: ['Apartment'],
                    interestedPropertyIds: [],
                    assignedAgentId: users[2]?.id || users[0]?.id,
                    notes: 'Imported from CSV.',
                  });
                });
                setCsvRows([]);
                setCsvCount(0);
                setImportOpen(false);
              }}
              className="rounded-lg bg-teal-600 px-3.5 py-2 text-xs font-semibold text-white disabled:opacity-40"
            >
              Import {csvCount > 0 ? `${csvCount} Leads` : 'CSV'}
            </button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteLead(deleteTarget.id)}
        title="Delete Lead"
        message={`Are you sure you want to delete ${deleteTarget?.name}? This removes the lead from the active pipeline.`}
        confirmLabel="Delete Lead"
      />
    </div>
  );
}
