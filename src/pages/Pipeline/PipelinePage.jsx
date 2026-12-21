import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Calendar, CheckCircle2, Columns3, Eye, List, Plus, Search, XCircle } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import Modal from '../../components/common/Modal';
import RowActionsMenu from '../../components/common/RowActionsMenu';
import AccessRestricted from '../../components/common/AccessRestricted';
import { useCRM } from '../../context/CRMContext';
import { DEAL_STAGES } from '../../constants/crmConfig';
import { formatDate, formatINRCompact, getInitials } from '../../utils/formatters';

const OPEN_STAGE_IDS = ['New Leads', 'Contacted', 'Qualified', 'Site Visit', 'Negotiation'];
const CLOSED_STAGE_IDS = ['Closed Won', 'Closed Lost'];

export default function PipelinePage() {
  const navigate = useNavigate();
  const { deals, contacts, properties, users, can, updateDeal, createBooking } = useCRM();

  const [viewMode, setViewMode] = useState('active');
  const [layoutMode, setLayoutMode] = useState('list'); // list | board
  const [query, setQuery] = useState('');
  const [agentFilter, setAgentFilter] = useState('All');
  const [draggedDealId, setDraggedDealId] = useState(null);
  const [dragOverStage, setDragOverStage] = useState(null);
  const [lostModalDeal, setLostModalDeal] = useState(null);
  const [lostReason, setLostReason] = useState('');
  const [wonPromptDeal, setWonPromptDeal] = useState(null);

  const visibleStages = useMemo(() => {
    if (viewMode === 'closed') {
      return DEAL_STAGES.filter((s) => CLOSED_STAGE_IDS.includes(s.id));
    }
    if (viewMode === 'all') {
      return DEAL_STAGES;
    }
    return DEAL_STAGES.filter((s) => OPEN_STAGE_IDS.includes(s.id));
  }, [viewMode]);

  const filteredDeals = useMemo(() => {
    const q = query.trim().toLowerCase();
    return deals.filter((d) => {
      const c = contacts.find((x) => x.id === d.contactId);
      const p = properties.find((x) => x.id === d.propertyId);
      const matchQ =
        !q ||
        d.title.toLowerCase().includes(q) ||
        (c?.name || '').toLowerCase().includes(q) ||
        (p?.title || '').toLowerCase().includes(q);
      const matchA = agentFilter === 'All' || d.assignedAgentId === agentFilter;
      return matchQ && matchA;
    });
  }, [deals, contacts, properties, query, agentFilter]);

  if (!can('deals', 'view')) {
    return <AccessRestricted />;
  }

  const moveDealToStage = (deal, targetStage) => {
    if (!deal || deal.stage === targetStage) return;
    if (targetStage === 'Closed Lost') {
      setLostModalDeal(deal);
      setLostReason('');
      return;
    }
    updateDeal(deal.id, { stage: targetStage });
    if (targetStage === 'Closed Won') {
      setWonPromptDeal(deal);
    }
  };

  const handleDrop = (e, stageId) => {
    e.preventDefault();
    const id = e.dataTransfer.getData('text/plain') || draggedDealId;
    const deal = deals.find((d) => d.id === id);
    setDragOverStage(null);
    setDraggedDealId(null);
    if (deal) moveDealToStage(deal, stageId);
  };

  const getNextStage = (stageId) => {
    const idx = OPEN_STAGE_IDS.indexOf(stageId);
    if (idx === -1) return null;
    if (idx < OPEN_STAGE_IDS.length - 1) return OPEN_STAGE_IDS[idx + 1];
    return 'Closed Won';
  };

  const gridClass =
    viewMode === 'closed'
      ? 'grid grid-cols-1 gap-4 sm:grid-cols-2'
      : viewMode === 'all'
      ? 'flex gap-3.5 overflow-x-auto pb-4'
      : 'grid grid-cols-1 gap-3.5 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5';

  return (
    <div className="space-y-5">
      <PageHeader
        title="Sales Pipeline"
        actions={
          <>
            <div className="inline-flex rounded-lg border border-edge bg-canvas p-0.5">
              {[
                { id: 'list', label: 'List', Icon: List },
                { id: 'board', label: 'Board', Icon: Columns3 },
              ].map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => setLayoutMode(l.id)}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-all ${
                    layoutMode === l.id
                      ? 'bg-surface text-teal-600 shadow-2xs'
                      : 'text-muted hover:text-ink'
                  }`}
                >
                  <l.Icon className="h-3.5 w-3.5" />
                  {l.label}
                </button>
              ))}
            </div>
            <div className="inline-flex rounded-lg border border-edge bg-canvas p-0.5">
              {[
                { id: 'active', label: 'Active' },
                { id: 'closed', label: 'Closed' },
                { id: 'all', label: 'All' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setViewMode(tab.id)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                    viewMode === tab.id
                      ? 'bg-surface text-teal-600 shadow-2xs'
                      : 'text-muted hover:text-ink'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            {can('deals', 'create') && (
              <button
                type="button"
                onClick={() => navigate('/deals?create=1')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-700 transition-colors"
              >
                <Plus className="h-4 w-4" />
                Add Deal
              </button>
            )}
          </>
        }
      />

      {/* Filter Bar */}
      <div className="flex flex-col gap-3 rounded-xl border border-edge bg-surface p-3.5 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search deals by title, customer, or property..."
            className="h-9 w-full rounded-lg border border-edge bg-canvas/60 pl-9 pr-3 text-xs focus:border-teal-600 focus:bg-surface focus:outline-none"
          />
        </div>
        <select
          value={agentFilter}
          onChange={(e) => setAgentFilter(e.target.value)}
          className="h-9 rounded-lg border border-edge bg-canvas/60 px-3 text-xs font-medium"
        >
          <option value="All">All Advisors</option>
          {users.map((u) => (
            <option key={u.id} value={u.id}>
              {u.name}
            </option>
          ))}
        </select>
      </div>

      {/* Pipeline View: List (Default) or Board (Cards) */}
      {layoutMode === 'list' ? (
        (() => {
          const nonEmptyStages = visibleStages
            .map((stage) => {
              const stageDeals = filteredDeals.filter((d) => d.stage === stage.id);
              return {
                stage,
                stageDeals,
                stageValue: stageDeals.reduce((sum, d) => sum + (Number(d.value) || 0), 0),
              };
            })
            .filter((g) => g.stageDeals.length > 0);

          if (nonEmptyStages.length === 0) {
            return (
              <div className="rounded-xl border border-edge bg-surface py-12 text-center">
                <p className="text-sm font-medium text-ink">No deals match your filters.</p>
                {(query || agentFilter !== 'All') && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      setAgentFilter('All');
                    }}
                    className="mt-3 rounded-lg bg-teal-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-700"
                  >
                    Reset Filters
                  </button>
                )}
              </div>
            );
          }

          return (
            <div className="overflow-hidden rounded-xl border border-edge bg-surface shadow-[0_1px_2px_rgba(16,43,70,0.03)]">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-edge bg-canvas/80 text-[11px] font-semibold uppercase tracking-wider text-muted">
                      <th className="px-4 py-3">Deal</th>
                      <th className="px-4 py-3">Customer</th>
                      <th className="px-4 py-3">Advisor</th>
                      <th className="px-4 py-3">Closing</th>
                      <th className="px-4 py-3 text-right">Value</th>
                      <th className="px-4 py-3">Stage</th>
                      <th className="w-12 px-3 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-edge">
                    {nonEmptyStages.map(({ stage, stageDeals, stageValue }) => (
                      <React.Fragment key={stage.id}>
                        <tr className="bg-canvas/55">
                          <td colSpan={7} className="px-4 py-2">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <span
                                  className="h-2.5 w-2.5 rounded-full"
                                  style={{ backgroundColor: stage.color }}
                                />
                                <span className="font-display text-xs font-bold text-ink">
                                  {stage.label}
                                </span>
                                <span className="rounded-full bg-surface px-2 py-0.5 text-[11px] font-semibold text-navy-900 tabular-nums border border-edge">
                                  {stageDeals.length}
                                </span>
                              </div>
                              <span className="text-xs font-bold text-navy-900 tabular-nums">
                                {formatINRCompact(stageValue)}
                              </span>
                            </div>
                          </td>
                        </tr>
                        {stageDeals.map((deal) => {
                          const contact = contacts.find((c) => c.id === deal.contactId);
                          const property = properties.find((p) => p.id === deal.propertyId);
                          const agent = users.find((u) => u.id === deal.assignedAgentId);
                          const nextStage = getNextStage(deal.stage);
                          return (
                            <tr
                              key={deal.id}
                              onClick={() => navigate(`/deals/${deal.id}`)}
                              className="cursor-pointer transition-colors hover:bg-canvas/60"
                            >
                              <td className="px-4 py-3 min-w-[200px]">
                                <div className="font-semibold text-ink">{deal.title}</div>
                                <div className="mt-0.5 text-[11px] text-muted truncate max-w-[260px]">
                                  {property?.title || 'Property'}
                                </div>
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap text-ink">
                                {contact?.name || '-'}
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap">
                                <div className="flex items-center gap-1.5 text-muted">
                                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-navy-900 text-[9px] font-bold text-white">
                                    {getInitials(agent?.name || 'A')}
                                  </span>
                                  <span>{agent?.name?.split(' ')[0] || 'Agent'}</span>
                                </div>
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap text-muted tabular-nums">
                                {formatDate(deal.expectedCloseDate, {
                                  month: 'short',
                                  day: '2-digit',
                                  year: 'numeric',
                                })}
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap text-right font-display text-sm font-bold text-navy-900 tabular-nums">
                                {formatINRCompact(deal.value)}
                              </td>
                              <td
                                className="px-4 py-3 whitespace-nowrap"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <select
                                  value={deal.stage}
                                  disabled={!can('deals', 'edit')}
                                  onChange={(e) => moveDealToStage(deal, e.target.value)}
                                  aria-label={`Stage for ${deal.title}`}
                                  className="h-8 w-[140px] rounded-lg border border-edge bg-canvas/60 px-2 text-xs font-medium text-ink focus:border-teal-600 focus:bg-surface focus:outline-none"
                                >
                                  {DEAL_STAGES.map((s) => (
                                    <option key={s.id} value={s.id}>
                                      {s.label}
                                    </option>
                                  ))}
                                </select>
                              </td>
                              <td
                                className="px-3 py-3 text-right"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <RowActionsMenu
                                  label={`Actions for ${deal.title}`}
                                  items={[
                                    {
                                      label: 'View Deal',
                                      icon: Eye,
                                      onClick: () => navigate(`/deals/${deal.id}`),
                                    },
                                    ...(nextStage
                                      ? [
                                          {
                                            label: `Move to ${nextStage}`,
                                            icon: ArrowRight,
                                            hidden: !can('deals', 'edit'),
                                            onClick: () => moveDealToStage(deal, nextStage),
                                          },
                                        ]
                                      : []),
                                    {
                                      label: 'Mark Closed Won',
                                      icon: CheckCircle2,
                                      hidden:
                                        !can('deals', 'edit') ||
                                        deal.stage === 'Closed Won',
                                      onClick: () => moveDealToStage(deal, 'Closed Won'),
                                    },
                                    {
                                      label: 'Mark Closed Lost',
                                      icon: XCircle,
                                      danger: true,
                                      hidden:
                                        !can('deals', 'edit') ||
                                        deal.stage === 'Closed Lost',
                                      onClick: () => moveDealToStage(deal, 'Closed Lost'),
                                    },
                                  ]}
                                />
                              </td>
                            </tr>
                          );
                        })}
                      </React.Fragment>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })()
      ) : (
      <div className={gridClass}>
        {visibleStages.map((stage) => {
          const stageDeals = filteredDeals.filter((d) => d.stage === stage.id);
          const stageValue = stageDeals.reduce((sum, d) => sum + (Number(d.value) || 0), 0);
          const isDropActive = dragOverStage === stage.id;

          return (
            <div
              key={stage.id}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverStage(stage.id);
              }}
              onDragLeave={() => setDragOverStage(null)}
              onDrop={(e) => handleDrop(e, stage.id)}
              className={`flex min-w-0 flex-col rounded-xl border bg-canvas-alt/60 transition-all ${
                viewMode === 'all' ? 'w-[250px] shrink-0' : ''
              } ${
                isDropActive
                  ? 'border-teal-600 bg-teal-600/[0.06] ring-2 ring-teal-600/20'
                  : 'border-edge'
              }`}
            >
              {/* Column Top Accent Bar */}
              <div
                className="h-1 w-full rounded-t-xl"
                style={{ backgroundColor: stage.color }}
              />

              {/* Column Header */}
              <div className="flex items-center justify-between border-b border-edge bg-surface px-3.5 py-2.5">
                <div className="flex min-w-0 items-center gap-2">
                  <span className="truncate font-display text-xs font-bold text-ink">
                    {stage.label}
                  </span>
                  <span className="shrink-0 rounded-full bg-canvas px-1.5 py-0.5 text-[10px] font-semibold text-navy-900 tabular-nums">
                    {stageDeals.length}
                  </span>
                </div>
                <span className="ml-2 shrink-0 text-[11px] font-semibold text-muted tabular-nums">
                  {formatINRCompact(stageValue)}
                </span>
              </div>

              {/* Cards */}
              <div className="flex-1 space-y-2.5 p-2.5 min-h-[260px]">
                {stageDeals.length === 0 ? (
                  <div className="flex h-24 items-center justify-center rounded-lg border border-dashed border-edge text-[11px] text-muted">
                    Drop deal here
                  </div>
                ) : (
                  stageDeals.map((deal) => {
                    const contact = contacts.find((c) => c.id === deal.contactId);
                    const property = properties.find((p) => p.id === deal.propertyId);
                    const agent = users.find((u) => u.id === deal.assignedAgentId);
                    const nextStage = getNextStage(deal.stage);
                    const isDragging = draggedDealId === deal.id;

                    return (
                      <div
                        key={deal.id}
                        draggable={can('deals', 'edit')}
                        onDragStart={(e) => {
                          setDraggedDealId(deal.id);
                          e.dataTransfer.setData('text/plain', deal.id);
                        }}
                        onDragEnd={() => {
                          setDraggedDealId(null);
                          setDragOverStage(null);
                        }}
                        onClick={() => navigate(`/deals/${deal.id}`)}
                        className={`group cursor-pointer rounded-xl border border-edge bg-surface p-3 shadow-[0_1px_2px_rgba(16,43,70,0.03)] transition-all hover:border-teal-600/40 hover:shadow-md ${
                          isDragging ? 'opacity-50 scale-[0.98]' : ''
                        }`}
                      >
                        <div className="flex items-start justify-between gap-1.5">
                          <div className="min-w-0 flex-1">
                            <div
                              className="truncate text-xs font-semibold text-ink group-hover:text-teal-600 transition-colors"
                              title={deal.title}
                            >
                              {deal.title}
                            </div>
                            <div className="mt-1 font-display text-base font-bold text-navy-900 tabular-nums">
                              {formatINRCompact(deal.value)}
                            </div>
                          </div>

                          <RowActionsMenu
                            actions={[
                              {
                                label: 'View deal',
                                icon: Eye,
                                variant: 'teal',
                                onClick: () => navigate(`/deals/${deal.id}`),
                              },
                              can('deals', 'edit') &&
                                nextStage && {
                                  label: `Move to ${nextStage}`,
                                  icon: ArrowRight,
                                  onClick: () => moveDealToStage(deal, nextStage),
                                },
                              can('deals', 'edit') &&
                                deal.stage !== 'Closed Won' && {
                                  label: 'Mark Won',
                                  icon: CheckCircle2,
                                  variant: 'success',
                                  onClick: () => moveDealToStage(deal, 'Closed Won'),
                                },
                              can('deals', 'edit') &&
                                deal.stage !== 'Closed Lost' && {
                                  label: 'Mark Lost',
                                  icon: XCircle,
                                  variant: 'danger',
                                  onClick: () => moveDealToStage(deal, 'Closed Lost'),
                                },
                            ]}
                          />
                        </div>

                        <div className="mt-2 truncate text-[11px] font-medium text-muted">
                          {contact?.name || 'Customer'}
                          {property?.title ? ` · ${property.title}` : ''}
                        </div>

                        <div className="mt-3 flex items-center justify-between border-t border-edge pt-2.5 text-[11px] text-muted">
                          <div className="flex min-w-0 items-center gap-1.5">
                            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-navy-900/10 text-[9px] font-bold text-navy-900">
                              {getInitials(agent?.name || 'A')}
                            </span>
                            <span className="truncate">{agent?.name?.split(' ')[0] || 'Agent'}</span>
                          </div>
                          <span className="inline-flex shrink-0 items-center gap-1 tabular-nums">
                            <Calendar className="h-3 w-3" />
                            {formatDate(deal.expectedCloseDate, { month: 'short', day: '2-digit' })}
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>
      )}

      {/* Closed Lost Reason Modal */}
      <Modal
        open={!!lostModalDeal}
        onClose={() => setLostModalDeal(null)}
        title="Mark Deal Closed Lost"
        size="sm"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!lostReason.trim()) return;
            updateDeal(lostModalDeal.id, {
              stage: 'Closed Lost',
              lostReason: lostReason.trim(),
            });
            setLostModalDeal(null);
          }}
          className="space-y-4"
        >
          <div>
            <label className="mb-1 block text-xs font-semibold text-ink">
              Loss Reason *
            </label>
            <textarea
              required
              rows={3}
              value={lostReason}
              onChange={(e) => setLostReason(e.target.value)}
              className="w-full rounded-lg border border-edge p-3 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setLostModalDeal(null)}
              className="rounded-lg border border-edge px-3.5 py-2 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-danger px-4 py-2 text-xs font-semibold text-white"
            >
              Confirm Closed Lost
            </button>
          </div>
        </form>
      </Modal>

      {/* Closed Won -> Create Booking Prompt */}
      <Modal
        open={!!wonPromptDeal}
        onClose={() => setWonPromptDeal(null)}
        title="Deal Marked Closed Won"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-xs leading-relaxed text-muted">
            Convert this deal into a confirmed booking now?
          </p>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setWonPromptDeal(null)}
              className="rounded-lg border border-edge px-3.5 py-2 text-xs font-semibold"
            >
              Later
            </button>
            <button
              type="button"
              onClick={() => {
                createBooking({
                  dealId: wonPromptDeal.id,
                  contactId: wonPromptDeal.contactId,
                  propertyId: wonPromptDeal.propertyId,
                  agentId: wonPromptDeal.assignedAgentId,
                  agreedValue: wonPromptDeal.value,
                  bookingAmount: Math.round(wonPromptDeal.value * 0.1),
                  paymentPlan: 'Construction Linked Plan (CLP)',
                  notes: `Created directly from pipeline closure (${wonPromptDeal.code}).`,
                });
                setWonPromptDeal(null);
                navigate('/bookings');
              }}
              className="rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white"
            >
              Create Booking
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
