import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, Calendar, Layers, MapPin, Plus, Search } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import EmptyState from '../../components/common/EmptyState';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import AccessRestricted from '../../components/common/AccessRestricted';
import { useCRM } from '../../context/CRMContext';
import { CITIES, PROJECT_STATUSES } from '../../constants/crmConfig';
import { formatDate } from '../../utils/formatters';

export default function ProjectsPage() {
  const navigate = useNavigate();
  const { projects, units, buildings, can, createProject } = useCRM();
  const [query, setQuery] = useState('');
  const [cityFilter, setCityFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);

  const filteredProjects = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      const matchQ =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.developer.toLowerCase().includes(q) ||
        p.locality.toLowerCase().includes(q) ||
        p.city.toLowerCase().includes(q);
      const matchC = cityFilter === 'All' || p.city === cityFilter;
      const matchS = statusFilter === 'All' || p.status === statusFilter;
      return matchQ && matchC && matchS;
    });
  }, [projects, query, cityFilter, statusFilter]);

  const [form, setForm] = useState({
    name: '',
    developer: '',
    category: 'Residential',
    city: 'Ahmedabad',
    locality: '',
    address: '',
    status: 'Under Construction',
    expectedCompletion: '2028-06-30',
    completionPercent: 45,
    description: '',
  });

  if (!can('projects', 'view')) {
    return <AccessRestricted moduleName="Projects" />;
  }

  const handleCreate = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    createProject({
      ...form,
      completionPercent: Number(form.completionPercent) || 0,
      launchDate: new Date().toISOString().slice(0, 10),
      amenities: ['Clubhouse', '24x7 Security', 'EV Charging'],
    });
    setModalOpen(false);
    setForm((f) => ({ ...f, name: '', developer: '', locality: '', address: '', description: '' }));
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Projects"
        badge={`${projects.length} projects`}
        actions={
          can('projects', 'create') && (
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700"
            >
              <Plus className="h-4 w-4" />
              New Project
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
            placeholder="Search projects by name, developer, or locality..."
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
          {PROJECT_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {filteredProjects.length === 0 ? (
        <EmptyState
          title="No projects match your filters"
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
        {filteredProjects.map((proj) => {
          const projUnits = units.filter((u) => u.projectId === proj.id);
          const avail = projUnits.filter((u) => u.status === 'Available').length;
          const soldOrBooked = projUnits.filter(
            (u) => u.status === 'Sold' || u.status === 'Booked'
          ).length;
          const bldCount = buildings.filter((b) => b.projectId === proj.id).length;

          return (
            <div
              key={proj.id}
              onClick={() => navigate(`/projects/${proj.id}`)}
              className="group cursor-pointer overflow-hidden rounded-2xl border border-edge bg-white shadow-[0_1px_2px_rgba(16,43,70,0.03)] hover:border-teal-600/40 hover:shadow-md transition-all flex flex-col"
            >
              <div className="relative aspect-[16/9] overflow-hidden bg-canvas">
                <img
                  src={proj.imageUrl}
                  alt={proj.name}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <span
                  className={`absolute right-3 top-3 rounded-md px-2.5 py-1 text-[11px] font-semibold shadow-sm ${
                    proj.status === 'Completed'
                      ? 'bg-success text-white'
                      : proj.status === 'Near Completion'
                      ? 'bg-teal-600 text-white'
                      : proj.status === 'Launch'
                      ? 'bg-info text-white'
                      : 'bg-navy-900/90 text-white backdrop-blur-xs'
                  }`}
                >
                  {proj.status}
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  <h3 className="font-display text-base font-bold text-ink group-hover:text-teal-600">
                    {proj.name}
                  </h3>
                  <div className="mt-0.5 text-xs font-medium text-muted">{proj.developer}</div>
                  <div className="mt-1.5 flex items-center gap-1 text-xs text-muted">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-teal-600" />
                    <span className="truncate">
                      {proj.locality}, {proj.city}
                    </span>
                  </div>
                </div>

                <div className="mt-4 space-y-3 border-t border-edge pt-3">
                  <div>
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="text-muted">Construction Progress</span>
                      <span className="font-semibold text-navy-900">{proj.completionPercent}%</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-canvas-alt">
                      <div
                        className="h-full rounded-full bg-teal-600"
                        style={{ width: `${proj.completionPercent}%` }}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 rounded-lg bg-canvas p-2.5 text-center text-xs">
                    <div>
                      <div className="text-[10px] text-muted">Total Units</div>
                      <div className="font-bold text-ink">{projUnits.length}</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-muted">Available</div>
                      <div className="font-bold text-success">{avail}</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-muted">Sold / Booked</div>
                      <div className="font-bold text-navy-900">{soldOrBooked}</div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-muted">
                    <span className="inline-flex items-center gap-1">
                      <Layers className="h-3.5 w-3.5" />
                      {bldCount} Towers
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      Handover {formatDate(proj.expectedCompletion, { month: 'short', year: 'numeric' })}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create New Project">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold">Project Name *</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="h-9 w-full rounded-lg border border-edge px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Developer *</label>
              <input
                required
                value={form.developer}
                onChange={(e) => setForm({ ...form, developer: e.target.value })}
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
              <label className="mb-1 block text-xs font-semibold">Locality</label>
              <input
                value={form.locality}
                onChange={(e) => setForm({ ...form, locality: e.target.value })}
                className="h-9 w-full rounded-lg border border-edge px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="h-9 w-full rounded-lg border border-edge px-3 text-sm"
              >
                {PROJECT_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Completion (%)</label>
              <input
                type="number"
                min="0"
                max="100"
                value={form.completionPercent}
                onChange={(e) => setForm({ ...form, completionPercent: e.target.value })}
                className="h-9 w-full rounded-lg border border-edge px-3 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Description</label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full rounded-lg border border-edge p-3 text-sm"
            />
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
              Create Project
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
