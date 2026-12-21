import React, { useState } from 'react';
import { Building2, Mail, MapPin, Network, Phone, Plus, Search } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import EmptyState from '../../components/common/EmptyState';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import AccessRestricted from '../../components/common/AccessRestricted';
import { useCRM } from '../../context/CRMContext';
import { CITIES } from '../../constants/crmConfig';
import { formatDate, formatINRCompact } from '../../utils/formatters';

export default function BrokersPage() {
  const { brokers, leads, deals, commissions, can, createBroker } = useCRM();
  const [query, setQuery] = useState('');
  const [cityFilter, setCityFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedBroker, setSelectedBroker] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  const [form, setForm] = useState({
    name: '',
    companyName: '',
    phone: '',
    email: '',
    city: 'Ahmedabad',
    commissionRate: 1.5,
    serviceAreas: 'Bopal, SG Highway',
    agreementValidTill: '2027-12-31',
  });

  if (!can('network', 'view')) {
    return <AccessRestricted moduleName="Brokers & Partners" />;
  }

  const filtered = brokers.filter((b) => {
    const q = query.trim().toLowerCase();
    const matchQ =
      !q ||
      b.name.toLowerCase().includes(q) ||
      b.companyName.toLowerCase().includes(q) ||
      b.city.toLowerCase().includes(q);
    const matchC = cityFilter === 'All' || b.city === cityFilter;
    const matchS = statusFilter === 'All' || b.status === statusFilter;
    return matchQ && matchC && matchS;
  });

  const handleCreate = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    createBroker({
      ...form,
      commissionRate: Number(form.commissionRate) || 1.5,
      serviceAreas: form.serviceAreas.split(',').map((s) => s.trim()).filter(Boolean),
    });
    setModalOpen(false);
    setForm((f) => ({ ...f, name: '', companyName: '', phone: '', email: '' }));
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Brokers & Partners"
        badge={`${filtered.length} of ${brokers.length}`}
        actions={
          can('network', 'assign') && (
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700"
            >
              <Plus className="h-4 w-4" />
              Register Partner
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
            placeholder="Search partner name, firm, or city..."
            className="h-9 w-full rounded-lg border border-edge bg-canvas/60 pl-9 pr-3 text-xs focus:border-teal-600 focus:bg-surface focus:outline-none"
          />
        </div>
        <select
          value={cityFilter}
          onChange={(e) => setCityFilter(e.target.value)}
          className="h-9 rounded-lg border border-edge bg-canvas/60 px-3 text-xs font-medium"
        >
          <option value="All">All Cities</option>
          {CITIES.map((c) => (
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
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No partners match your filters"
          action={
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setCityFilter('All');
                setStatusFilter('All');
              }}
              className="rounded-lg border border-edge bg-surface px-3.5 py-2 text-xs font-semibold text-ink hover:bg-canvas"
            >
              Reset Filters
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((broker) => {
          const referredLeads = leads.filter((l) => l.brokerId === broker.id);
          const brokerDeals = deals.filter((d) => d.brokerId === broker.id);
          const closedVal = brokerDeals
            .filter((d) => d.stage === 'Closed Won')
            .reduce((s, d) => s + d.value, 0);
          const brokerComm = commissions
            .filter((c) => c.recipientId === broker.id)
            .reduce((s, c) => s + c.amount, 0);

          return (
            <div
              key={broker.id}
              onClick={() => setSelectedBroker(broker)}
              className="cursor-pointer rounded-xl border border-edge bg-white p-5 hover:border-teal-600/40 hover:shadow-md transition-all space-y-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-900 text-white">
                    <Network className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-display text-sm font-bold text-ink">{broker.name}</h3>
                    <div className="flex items-center gap-1 text-xs text-muted">
                      <Building2 className="h-3.5 w-3.5" />
                      {broker.companyName}
                    </div>
                  </div>
                </div>
                <StatusBadge status={broker.status} size="xs" />
              </div>

              <div className="space-y-1.5 text-xs text-muted">
                <div className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 text-teal-600" />
                  <span>{broker.phone}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 text-teal-600" />
                  <span>
                    {broker.city} ({broker.serviceAreas.join(', ')})
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 rounded-lg bg-canvas p-3 text-center">
                <div>
                  <div className="text-[10px] text-muted">Rate</div>
                  <div className="font-display text-sm font-bold text-teal-600">
                    {broker.commissionRate}%
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-muted">Referred Leads</div>
                  <div className="font-display text-sm font-bold text-ink">
                    {referredLeads.length}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-muted">Closed Volume</div>
                  <div className="font-display text-sm font-bold text-navy-900 tabular-nums">
                    {closedVal ? formatINRCompact(closedVal) : '₹0'}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-edge pt-3 text-[11px] text-muted">
                <span>Valid till {formatDate(broker.agreementValidTill)}</span>
                <span className="font-semibold text-ink">
                  Commission: {formatINRCompact(brokerComm)}
                </span>
              </div>
            </div>
          );
        })}
      </div>
      )}

      {/* Partner Detail Modal */}
      <Modal
        open={!!selectedBroker}
        onClose={() => setSelectedBroker(null)}
        title={selectedBroker?.name || ''}
      >
        {selectedBroker && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3 rounded-lg bg-canvas p-3">
              <div>
                <span className="text-muted">Code:</span>{' '}
                <strong>{selectedBroker.code}</strong>
              </div>
              <div>
                <span className="text-muted">Commission Rate:</span>{' '}
                <strong>{selectedBroker.commissionRate}%</strong>
              </div>
              <div className="flex items-center gap-1">
                <Mail className="h-3.5 w-3.5 text-teal-600" />
                {selectedBroker.email}
              </div>
              <div className="flex items-center gap-1">
                <Phone className="h-3.5 w-3.5 text-teal-600" />
                {selectedBroker.phone}
              </div>
            </div>
            <div>
              <h4 className="mb-2 font-semibold text-ink">Referred Leads</h4>
              {leads.filter((l) => l.brokerId === selectedBroker.id).length === 0 ? (
                <p className="text-muted">No referrals recorded yet.</p>
              ) : (
                <div className="space-y-2">
                  {leads
                    .filter((l) => l.brokerId === selectedBroker.id)
                    .map((l) => (
                      <div
                        key={l.id}
                        className="flex items-center justify-between rounded-lg border border-edge p-2.5"
                      >
                        <div>
                          <div className="font-semibold text-ink">{l.name}</div>
                          <div className="text-[11px] text-muted">
                            {l.preferredLocations.join(', ')}
                          </div>
                        </div>
                        <StatusBadge status={l.status} size="xs" />
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Create Partner Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Register Channel Partner">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold">Partner Name *</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="h-9 w-full rounded-lg border border-edge px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Agency / Firm Name *</label>
              <input
                required
                value={form.companyName}
                onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                className="h-9 w-full rounded-lg border border-edge px-3 text-sm"
              />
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
              <label className="mb-1 block text-xs font-semibold">Commission Rate (%)</label>
              <input
                type="number"
                step="0.25"
                value={form.commissionRate}
                onChange={(e) => setForm({ ...form, commissionRate: e.target.value })}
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
              Save Partner
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
