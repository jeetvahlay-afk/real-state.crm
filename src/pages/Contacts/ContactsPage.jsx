import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, Plus, Search, Trash2 } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/common/DataTable';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import AccessRestricted from '../../components/common/AccessRestricted';
import { useCRM } from '../../context/CRMContext';
import { CITIES } from '../../constants/crmConfig';
import { formatINRCompact, getInitials } from '../../utils/formatters';

export default function ContactsPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { contacts, companies, deals, can, createContact, deleteContact } = useCRM();

  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    type: 'Buyer',
    city: 'Ahmedabad',
    companyId: '',
    budgetMax: 15000000,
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
    return contacts.filter((c) => {
      if (typeFilter !== 'All' && !c.types.includes(typeFilter)) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        (c.email || '').toLowerCase().includes(q) ||
        (c.city || '').toLowerCase().includes(q)
      );
    });
  }, [contacts, query, typeFilter]);

  if (!can('contacts', 'view')) {
    return <AccessRestricted moduleName="Contacts" />;
  }

  const handleCreate = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    createContact({
      name: form.name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      types: [form.type],
      city: form.city,
      companyId: form.companyId,
      budgetMax: Number(form.budgetMax) || 0,
      preferredLocations: [form.city],
      tags: [form.type],
      notes: form.notes.trim(),
    });
    setModalOpen(false);
    setForm({
      name: '',
      phone: '',
      email: '',
      type: 'Buyer',
      city: 'Ahmedabad',
      companyId: '',
      budgetMax: 15000000,
      notes: '',
    });
  };

  const columns = [
    {
      key: 'name',
      label: 'Customer',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#102B46]/10 text-xs font-bold text-[#102B46]">
            {getInitials(row.name)}
          </div>
          <div>
            <div className="font-semibold text-[#172B45]">{row.name}</div>
            <div className="text-[11px] text-[#758397]">{row.email || row.phone}</div>
          </div>
        </div>
      ),
    },
    {
      key: 'phone',
      label: 'Phone',
      render: (row) => <span className="text-xs text-[#172B45]">{row.phone}</span>,
    },
    {
      key: 'types',
      label: 'Segment',
      render: (row) => (
        <div className="flex flex-wrap gap-1">
          {row.types.map((t) => (
            <span
              key={t}
              className="rounded-md border border-[#E7ECF2] bg-[#F5F7FA] px-2 py-0.5 text-[11px] font-medium text-[#102B46]"
            >
              {t}
            </span>
          ))}
        </div>
      ),
    },
    {
      key: 'companyId',
      label: 'Company',
      render: (row) => {
        const comp = companies.find((c) => c.id === row.companyId);
        return <span className="text-xs text-[#758397]">{comp?.name || 'Individual'}</span>;
      },
    },
    {
      key: 'city',
      label: 'City',
      sortable: true,
      render: (row) => <span className="text-xs text-[#172B45]">{row.city}</span>,
    },
    {
      key: 'budgetMax',
      label: 'Budget Range',
      align: 'right',
      sortable: true,
      render: (row) => (
        <span className="font-semibold text-[#102B46]">
          {row.budgetMax ? formatINRCompact(row.budgetMax) : '—'}
        </span>
      ),
    },
    {
      key: 'deals',
      label: 'Deals',
      align: 'right',
      render: (row) => (
        <span className="text-xs font-semibold text-[#078C91]">
          {deals.filter((d) => d.contactId === row.id).length}
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (row) => (
        <div className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={() => navigate(`/contacts/${row.id}`)}
            className="rounded-md p-1.5 text-[#758397] hover:bg-[#F5F7FA] hover:text-[#078C91]"
          >
            <Eye className="h-4 w-4" />
          </button>
          {can('contacts', 'delete') && (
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
        title="Contacts Directory"
        breadcrumbs={[{ label: 'Sales & Relationships', to: '/dashboard' }, { label: 'Contacts' }]}
        actions={
          can('contacts', 'create') && (
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#078C91] px-4 py-2 text-xs font-semibold text-white hover:bg-[#06757a]"
            >
              <Plus className="h-4 w-4" />
              Add Contact
            </button>
          )
        }
      />

      <div className="flex flex-col gap-3 rounded-xl border border-[#E7ECF2] bg-white p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#758397]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search contacts by name, phone, email, or city..."
            className="h-9 w-full rounded-lg border border-[#E7ECF2] bg-[#F5F7FA]/60 pl-9 pr-3 text-xs focus:border-[#078C91] focus:bg-white focus:outline-none"
          />
        </div>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="h-9 rounded-lg border border-[#E7ECF2] px-3 text-xs text-[#172B45]"
        >
          <option value="All">All Segments</option>
          <option value="Buyer">Buyer</option>
          <option value="Investor">Investor</option>
          <option value="Tenant">Tenant</option>
          <option value="Seller">Seller</option>
        </select>
      </div>

      <DataTable
        data={filtered}
        columns={columns}
        onRowClick={(row) => navigate(`/contacts/${row.id}`)}
      />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add New Contact"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#172B45]">Full Name *</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#172B45]">Phone *</label>
              <input
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+91 98250 12345"
                className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#172B45]">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#172B45]">Segment</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
              >
                <option value="Buyer">Buyer</option>
                <option value="Investor">Investor</option>
                <option value="Tenant">Tenant</option>
                <option value="Seller">Seller</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#172B45]">City</label>
              <select
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
              >
                {CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#172B45]">Company</label>
              <select
                value={form.companyId}
                onChange={(e) => setForm({ ...form, companyId: e.target.value })}
                className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
              >
                <option value="">Individual</option>
                {companies.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#172B45]">Notes</label>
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
              Save Contact
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteContact(deleteTarget.id)}
        title="Delete Contact"
        message={`Remove ${deleteTarget?.name} from the contacts directory?`}
      />
    </div>
  );
}
