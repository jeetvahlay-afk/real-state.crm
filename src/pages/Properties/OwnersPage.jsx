import React, { useState } from 'react';
import { Plus, Search, UserCheck } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/common/DataTable';
import Modal from '../../components/common/Modal';
import AccessRestricted from '../../components/common/AccessRestricted';
import { useCRM } from '../../context/CRMContext';
import { CITIES } from '../../constants/crmConfig';
import { formatDate } from '../../utils/formatters';

export default function OwnersPage() {
  const { owners, properties, can, createOwner } = useCRM();
  const [query, setQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const [form, setForm] = useState({
    name: '',
    type: 'Individual',
    phone: '',
    email: '',
    city: 'Ahmedabad',
    agreementStart: '2026-12-01',
    agreementEnd: '2027-11-30',
    preferredChannel: 'Phone & WhatsApp',
    notes: '',
  });

  if (!can('properties', 'view')) {
    return <AccessRestricted moduleName="Property Owners" />;
  }

  const filtered = owners.filter((o) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      o.name.toLowerCase().includes(q) ||
      o.city.toLowerCase().includes(q) ||
      o.type.toLowerCase().includes(q)
    );
  });

  const handleCreate = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    createOwner(form);
    setModalOpen(false);
    setForm((f) => ({ ...f, name: '', phone: '', email: '', notes: '' }));
  };

  const columns = [
    {
      key: 'name',
      label: 'Property Owner',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-600/10 text-teal-600">
            <UserCheck className="h-4 w-4" />
          </div>
          <div>
            <div className="font-semibold text-ink">{row.name}</div>
            <div className="text-[11px] text-muted">{row.email}</div>
          </div>
        </div>
      ),
    },
    { key: 'type', label: 'Ownership Type', sortable: true },
    { key: 'phone', label: 'Contact' },
    { key: 'city', label: 'City', sortable: true },
    {
      key: 'listings',
      label: 'Linked Properties',
      align: 'right',
      render: (row) => (
        <span className="font-semibold text-teal-600">
          {properties.filter((p) => p.ownerId === row.id).length}
        </span>
      ),
    },
    {
      key: 'agreementEnd',
      label: 'Mandate Valid Till',
      render: (row) => <span className="text-xs text-muted">{formatDate(row.agreementEnd)}</span>,
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Property Owners"
        badge={`${filtered.length} of ${owners.length}`}
        actions={
          can('properties', 'create') && (
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700"
            >
              <Plus className="h-4 w-4" />
              Add Owner
            </button>
          )
        }
      />

      <div className="rounded-xl border border-edge bg-white p-4">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search owners by name, type, or city..."
            className="h-9 w-full rounded-lg border border-edge bg-canvas/60 pl-9 pr-3 text-xs focus:border-teal-600 focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <DataTable data={filtered} columns={columns} />

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Register Property Owner">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold">Owner / Entity Name *</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="h-9 w-full rounded-lg border border-edge px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Ownership Type</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="h-9 w-full rounded-lg border border-edge px-3 text-sm"
              >
                <option value="Individual">Individual</option>
                <option value="Developer">Developer</option>
                <option value="Corporate">Corporate</option>
                <option value="Joint Owners">Joint Owners</option>
                <option value="Trust">Trust</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Phone *</label>
              <input
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="h-9 w-full rounded-lg border border-edge px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="h-9 w-full rounded-lg border border-edge px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">City</label>
              <select
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="h-9 w-full rounded-lg border border-edge px-3 text-sm"
              >
                {CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Mandate End Date</label>
              <input
                type="date"
                value={form.agreementEnd}
                onChange={(e) => setForm({ ...form, agreementEnd: e.target.value })}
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
              Save Owner
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
