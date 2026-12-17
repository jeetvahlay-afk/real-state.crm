import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Building, Calendar, MapPin } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';
import { useCRM } from '../../context/CRMContext';
import { UNIT_STATUSES } from '../../constants/crmConfig';
import { formatArea, formatDate, formatINR, formatINRCompact } from '../../utils/formatters';

export default function ProjectDetailPage() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const { projects, buildings, units, updateUnitStatus } = useCRM();

  const project = projects.find((p) => p.id === projectId);
  const projectBuildings = buildings.filter((b) => b.projectId === projectId);
  const projectUnits = units.filter((u) => u.projectId === projectId);

  const [selectedBuildingId, setSelectedBuildingId] = useState('All');
  const [selectedUnit, setSelectedUnit] = useState(projectUnits[0] || null);

  if (!project) {
    return (
      <div className="rounded-xl border border-[#E7ECF2] bg-white p-10 text-center">
        <p className="text-sm font-semibold text-[#172B45]">Project not found</p>
        <button
          type="button"
          onClick={() => navigate('/projects')}
          className="mt-4 rounded-lg bg-[#078C91] px-4 py-2 text-xs font-semibold text-white"
        >
          Back to Projects
        </button>
      </div>
    );
  }

  const visibleUnits =
    selectedBuildingId === 'All'
      ? projectUnits
      : projectUnits.filter((u) => u.buildingId === selectedBuildingId);

  const currentUnit = units.find((u) => u.id === selectedUnit?.id) || visibleUnits[0];

  return (
    <div className="space-y-6">
      <PageHeader
        title={project.name}
        subtitle={`${project.code} · Developed by ${project.developer}`}
        breadcrumbs={[{ label: 'Projects', to: '/projects' }, { label: project.code }]}
        actions={
          <button
            type="button"
            onClick={() => navigate('/projects')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E7ECF2] bg-white px-3.5 py-2 text-xs font-semibold text-[#172B45]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </button>
        }
      />

      {/* Hero Summary Card */}
      <div className="grid grid-cols-1 gap-5 rounded-2xl border border-[#E7ECF2] bg-white p-5 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <img
            src={project.imageUrl}
            alt={project.name}
            className="h-56 w-full rounded-xl object-cover"
          />
        </div>
        <div className="flex flex-col justify-between lg:col-span-7 space-y-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={project.status} />
              <span className="text-xs text-[#758397]">
                <MapPin className="mr-1 inline h-3.5 w-3.5 text-[#078C91]" />
                {project.address}
              </span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[#5B6B7F]">{project.description}</p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-lg bg-[#F5F7FA] p-3">
              <div className="text-[11px] text-[#758397]">Towers</div>
              <div className="mt-0.5 font-display text-lg font-bold text-[#172B45]">
                {projectBuildings.length}
              </div>
            </div>
            <div className="rounded-lg bg-[#F5F7FA] p-3">
              <div className="text-[11px] text-[#758397]">Total Tracked Units</div>
              <div className="mt-0.5 font-display text-lg font-bold text-[#172B45]">
                {projectUnits.length}
              </div>
            </div>
            <div className="rounded-lg bg-[#F5F7FA] p-3">
              <div className="text-[11px] text-[#758397]">Completion</div>
              <div className="mt-0.5 font-display text-lg font-bold text-[#078C91]">
                {project.completionPercent}%
              </div>
            </div>
            <div className="rounded-lg bg-[#F5F7FA] p-3">
              <div className="text-[11px] text-[#758397]">Possession</div>
              <div className="mt-0.5 text-xs font-bold text-[#172B45]">
                <Calendar className="mr-1 inline h-3.5 w-3.5 text-[#078C91]" />
                {formatDate(project.expectedCompletion, { month: 'short', year: 'numeric' })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Building & Unit Inventory Explorer */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8 rounded-xl border border-[#E7ECF2] bg-white p-5">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="font-display text-base font-semibold text-[#172B45]">
              Building & Unit Inventory Explorer
            </h2>
            <select
              value={selectedBuildingId}
              onChange={(e) => setSelectedBuildingId(e.target.value)}
              className="h-9 rounded-lg border border-[#E7ECF2] px-3 text-xs font-semibold"
            >
              <option value="All">All Towers ({projectUnits.length} units)</option>
              {projectBuildings.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name} ({b.totalFloors} floors)
                </option>
              ))}
            </select>
          </div>

          {visibleUnits.length === 0 ? (
            <div className="py-10 text-center text-xs text-[#758397]">
              No units seeded for this selection.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
              {visibleUnits.map((unit) => {
                const isSelected = currentUnit?.id === unit.id;
                return (
                  <button
                    key={unit.id}
                    type="button"
                    onClick={() => setSelectedUnit(unit)}
                    className={`rounded-xl border p-3.5 text-left transition-all ${
                      isSelected
                        ? 'border-[#078C91] bg-[#078C91]/[0.05] ring-1 ring-[#078C91]'
                        : 'border-[#E7ECF2] bg-white hover:border-[#078C91]/40'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-display text-sm font-bold text-[#102B46]">
                        {unit.code}
                      </span>
                      <StatusBadge status={unit.status} size="xs" />
                    </div>
                    <div className="mt-1.5 text-xs font-medium text-[#172B45]">
                      {unit.configuration} · {formatArea(unit.areaSqFt)}
                    </div>
                    <div className="mt-1 text-[11px] text-[#758397]">
                      {unit.floorLabel} · {unit.facing}
                    </div>
                    <div className="mt-2 font-display text-sm font-bold text-[#078C91] tabular-nums">
                      {formatINRCompact(unit.price)}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Selected Unit Panel */}
        <div className="lg:col-span-4 rounded-xl border border-[#E7ECF2] bg-white p-5 h-fit space-y-4">
          <div className="flex items-center gap-2 border-b border-[#E7ECF2] pb-3">
            <Building className="h-4 w-4 text-[#078C91]" />
            <h3 className="font-display text-sm font-semibold text-[#172B45]">
              Unit Inspector
            </h3>
          </div>

          {currentUnit ? (
            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-display text-lg font-bold text-[#102B46]">
                  {currentUnit.code}
                </span>
                <StatusBadge status={currentUnit.status} />
              </div>
              <div className="space-y-2 rounded-lg bg-[#F5F7FA] p-3">
                <div className="flex justify-between">
                  <span className="text-[#758397]">Configuration</span>
                  <span className="font-semibold text-[#172B45]">{currentUnit.configuration}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#758397]">Floor</span>
                  <span className="font-semibold text-[#172B45]">{currentUnit.floorLabel}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#758397]">Carpet / Super Area</span>
                  <span className="font-semibold text-[#172B45]">
                    {formatArea(currentUnit.areaSqFt)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#758397]">Facing</span>
                  <span className="font-semibold text-[#172B45]">{currentUnit.facing}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#758397]">All-in Price</span>
                  <span className="font-bold text-[#102B46]">{formatINR(currentUnit.price)}</span>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#758397]">
                  Update Unit Status
                </label>
                <select
                  value={currentUnit.status}
                  onChange={(e) => updateUnitStatus(currentUnit.id, e.target.value)}
                  className="h-9 w-full rounded-lg border border-[#E7ECF2] bg-white px-3 text-xs font-semibold"
                >
                  {UNIT_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ) : (
            <p className="text-xs text-[#758397]">Select a unit card to inspect details.</p>
          )}
        </div>
      </div>
    </div>
  );
}
