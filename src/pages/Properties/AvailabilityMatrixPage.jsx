import React, { useMemo, useState } from 'react';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';
import AccessRestricted from '../../components/common/AccessRestricted';
import { useCRM } from '../../context/CRMContext';
import { UNIT_STATUSES } from '../../constants/crmConfig';
import { formatArea, formatINRCompact } from '../../utils/formatters';

const TILE_STYLE = {
  Available: 'border-success/35 bg-success/10 text-success-dark hover:border-success',
  'On Hold': 'border-warning/35 bg-warning/12 text-warning-dark hover:border-warning',
  Booked: 'border-navy-900/25 bg-navy-900/8 text-navy-900 hover:border-navy-900',
  Sold: 'border-edge bg-canvas text-muted hover:border-muted',
};

export default function AvailabilityMatrixPage() {
  const { projects, buildings, units, can, updateUnitStatus } = useCRM();
  const [projectId, setProjectId] = useState(projects[0]?.id || 'All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [configFilter, setConfigFilter] = useState('All');
  const [selectedUnitId, setSelectedUnitId] = useState(units[0]?.id || null);

  const uniqueConfigs = useMemo(
    () => [...new Set(units.map((u) => u.config).filter(Boolean))],
    [units]
  );

  const visibleUnits = useMemo(
    () =>
      units.filter((u) => {
        const matchP = projectId === 'All' || u.projectId === projectId;
        const matchS = statusFilter === 'All' || u.status === statusFilter;
        const matchC = configFilter === 'All' || u.config === configFilter;
        return matchP && matchS && matchC;
      }),
    [units, projectId, statusFilter, configFilter]
  );

  const selectedUnit = useMemo(
    () => units.find((u) => u.id === selectedUnitId) || visibleUnits[0] || null,
    [units, selectedUnitId, visibleUnits]
  );

  if (!can('projects', 'view')) {
    return <AccessRestricted />;
  }

  const counts = {
    Available: visibleUnits.filter((u) => u.status === 'Available').length,
    'On Hold': visibleUnits.filter((u) => u.status === 'On Hold').length,
    Booked: visibleUnits.filter((u) => u.status === 'Booked').length,
    Sold: visibleUnits.filter((u) => u.status === 'Sold').length,
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Availability Matrix"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              className="h-9 rounded-lg border border-edge bg-surface px-3 text-xs font-semibold text-ink"
            >
              <option value="All">All Projects</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-9 rounded-lg border border-edge bg-surface px-3 text-xs font-semibold text-ink"
            >
              <option value="All">All Statuses</option>
              {UNIT_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <select
              value={configFilter}
              onChange={(e) => setConfigFilter(e.target.value)}
              className="h-9 rounded-lg border border-edge bg-surface px-3 text-xs font-semibold text-ink"
            >
              <option value="All">All Configs</option>
              {uniqueConfigs.map((cfg) => (
                <option key={cfg} value={cfg}>
                  {cfg}
                </option>
              ))}
            </select>
          </div>
        }
      />

      {/* Live Status Counts */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {Object.entries(counts).map(([status, count]) => (
          <div key={status} className="rounded-xl border border-edge bg-surface p-3.5">
            <div className="text-xs text-muted">{status}</div>
            <div className="mt-1 font-display text-2xl font-bold text-ink tabular-nums">
              {count}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Matrix Grid */}
        <div className="lg:col-span-8 rounded-xl border border-edge bg-surface p-5">
          {visibleUnits.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <p className="text-sm font-medium text-ink">No units match these filters.</p>
              <button
                type="button"
                onClick={() => {
                  setProjectId('All');
                  setStatusFilter('All');
                  setConfigFilter('All');
                }}
                className="mt-3 rounded-lg bg-teal-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-700"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 md:grid-cols-5">
              {visibleUnits.map((unit) => {
                const isSelected = selectedUnit?.id === unit.id;
                return (
                  <button
                    key={unit.id}
                    type="button"
                    onClick={() => setSelectedUnitId(unit.id)}
                    className={`rounded-xl border p-3 text-left transition-all ${
                      TILE_STYLE[unit.status] || TILE_STYLE.Available
                    } ${isSelected ? 'ring-2 ring-teal-600' : ''}`}
                  >
                    <div className="font-display text-sm font-bold">{unit.unitNumber}</div>
                    <div className="mt-0.5 text-[11px] opacity-80">{unit.config}</div>
                    <div className="mt-1.5 text-[11px] font-semibold tabular-nums">
                      {formatINRCompact(unit.price)}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Unit Inspector */}
        <div className="lg:col-span-4 rounded-xl border border-edge bg-surface p-5 h-fit">
          {selectedUnit ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-ink">
                  Unit {selectedUnit.unitNumber}
                </h2>
                <StatusBadge status={selectedUnit.status} size="xs" />
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-muted">Tower</span>
                  <span className="font-semibold text-ink">
                    {buildings.find((b) => b.id === selectedUnit.buildingId)?.name || '-'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">Configuration</span>
                  <span className="font-semibold text-ink">{selectedUnit.config}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">Carpet Area</span>
                  <span className="font-semibold text-ink">
                    {formatArea(selectedUnit.carpetSqFt)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">Facing</span>
                  <span className="font-semibold text-ink">{selectedUnit.facing}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">Price</span>
                  <span className="font-bold text-navy-900 tabular-nums">
                    {formatINRCompact(selectedUnit.price)}
                  </span>
                </div>
              </div>

              {can('projects', 'edit') && (
                <div className="border-t border-edge pt-3">
                  <label className="mb-1.5 block text-xs font-semibold text-ink">
                    Update Status
                  </label>
                  <select
                    value={selectedUnit.status}
                    onChange={(e) => updateUnitStatus(selectedUnit.id, e.target.value)}
                    className="h-9 w-full rounded-lg border border-edge bg-canvas px-3 text-xs font-semibold text-ink"
                  >
                    {UNIT_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
