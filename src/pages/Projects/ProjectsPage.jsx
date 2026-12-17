import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, Calendar, Layers, MapPin, Plus } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import AccessRestricted from '../../components/common/AccessRestricted';
import { useCRM } from '../../context/CRMContext';
import { CITIES, PROJECT_STATUSES } from '../../constants/crmConfig';
import { formatDate } from '../../utils/formatters';

export default function ProjectsPage() {
  const navigate = useNavigate();
  const { projects, units, buildings, can, createProject } = useCRM();
  const [modalOpen, setModalOpen] = useState(false);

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
        title="Real Estate Projects"
        breadcrumbs={[{ label: 'Property Operations', to: '/dashboard' }, { label: 'Projects' }]}
        actions={
          can('projects', 'create') && (
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#078C91] px-4 py-2 text-xs font-semibold text-white hover:bg-[#06757a]"
            >
              <Plus className="h-4 w-4" />
              New Project
            </button>
          )
        }
      />

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {projects.map((proj) => {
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
              className="group cursor-pointer overflow-hidden rounded-2xl border border-[#E7ECF2] bg-white shadow-[0_1px_2px_rgba(16,43,70,0.03)] hover:border-[#078C91]/40 hover:shadow-md transition-all flex flex-col"
            >
              <div className="relative aspect-[16/9] overflow-hidden bg-[#F5F7FA]">
                <img
                  src={proj.imageUrl}
                  alt={proj.name}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <span className="absolute left-3 top-3 rounded-md bg-[#102B46]/85 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                  {proj.code}
                </span>
                <div className="absolute right-3 top-3">
                  <StatusBadge status={proj.status} />
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <h3 className="font-display text-base font-bold text-[#172B45] group-hover:text-[#078C91]">
                    {proj.name}
                  </h3>
                  <div className="mt-1 text-xs font-medium text-[#758397]">{proj.developer}</div>
                  <div className="mt-1.5 flex items-center gap-1 text-xs text-[#758397]">
                    <MapPin className="h-3.5 w-3.5 text-[#078C91]" />
                    {proj.locality}, {proj.city}
                  </div>
                  <p className="mt-2.5 text-xs leading-relaxed text-[#758397] line-clamp-2">
                    {proj.description}
                  </p>
                </div>

                <div className="mt-4 space-y-3 border-t border-[#E7ECF2] pt-3">
                  <div>
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="text-[#758397]">Construction Progress</span>
                      <span className="font-semibold text-[#102B46]">{proj.completionPercent}%</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#F0F3F7]">
                      <div
                        className="h-full rounded-full bg-[#078C91]"
                        style={{ width: `${proj.completionPercent}%` }}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 rounded-lg bg-[#F5F7FA] p-2.5 text-center text-xs">
                    <div>
                      <div className="text-[10px] text-[#758397]">Total Units</div>
                      <div className="font-bold text-[#172B45]">{projUnits.length}</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-[#758397]">Available</div>
                      <div className="font-bold text-[#27A66A]">{avail}</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-[#758397]">Sold / Booked</div>
                      <div className="font-bold text-[#102B46]">{soldOrBooked}</div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-[#758397]">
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

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create New Project">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold">Project Name *</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Developer *</label>
              <input
                required
                value={form.developer}
                onChange={(e) => setForm({ ...form, developer: e.target.value })}
                className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">City</label>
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
              <label className="mb-1 block text-xs font-semibold">Locality</label>
              <input
                value={form.locality}
                onChange={(e) => setForm({ ...form, locality: e.target.value })}
                className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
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
                className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Description</label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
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
              Create Project
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
