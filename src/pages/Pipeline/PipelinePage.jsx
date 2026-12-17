import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Plus, User } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import Modal from '../../components/common/Modal';
import AccessRestricted from '../../components/common/AccessRestricted';
import { useCRM } from '../../context/CRMContext';
import { DEAL_STAGES } from '../../constants/crmConfig';
import { formatDate, formatINRCompact } from '../../utils/formatters';

export default function PipelinePage() {
  const navigate = useNavigate();
  const { deals, contacts, properties, users, can, updateDeal, createBooking } = useCRM();

  const [draggedDealId, setDraggedDealId] = useState(null);
  const [dragOverStage, setDragOverStage] = useState(null);
  const [lostModalDeal, setLostModalDeal] = useState(null);
  const [lostReason, setLostReason] = useState('');
  const [wonPromptDeal, setWonPromptDeal] = useState(null);

  if (!can('deals', 'view')) {
    return <AccessRestricted moduleName="Sales Pipeline" />;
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

  return (
    <div className="space-y-5">
      <PageHeader
        title="Sales Pipeline"
        breadcrumbs={[{ label: 'Sales & Relationships', to: '/dashboard' }, { label: 'Sales Pipeline' }]}
        actions={
          can('deals', 'create') && (
            <button
              type="button"
              onClick={() => navigate('/deals?create=1')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#078C91] px-4 py-2 text-xs font-semibold text-white hover:bg-[#06757a]"
            >
              <Plus className="h-4 w-4" />
              Add Deal
            </button>
          )
        }
      />

      {/* Horizontal Kanban Board */}
      <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 sm:snap-none">
        {DEAL_STAGES.map((stage) => {
          const stageDeals = deals.filter((d) => d.stage === stage.id);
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
              className={`flex w-[84vw] max-w-[300px] sm:w-[290px] shrink-0 snap-start flex-col rounded-xl border bg-[#F0F3F7]/70 transition-colors ${
                isDropActive ? 'border-[#078C91] bg-[#078C91]/[0.06]' : 'border-[#E7ECF2]'
              }`}
            >
              {/* Column Header */}
              <div className="border-b border-[#E7ECF2] bg-white rounded-t-xl p-3.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: stage.color }}
                    />
                    <span className="font-display text-xs font-bold text-[#172B45]">
                      {stage.label}
                    </span>
                  </div>
                  <span className="rounded-full bg-[#F5F7FA] px-2 py-0.5 text-[11px] font-semibold text-[#102B46]">
                    {stageDeals.length}
                  </span>
                </div>
                <div className="mt-1.5 text-xs font-semibold text-[#758397] tabular-nums">
                  {formatINRCompact(stageValue)}
                </div>
              </div>

              {/* Cards */}
              <div className="flex-1 space-y-2.5 p-2.5 min-h-[380px]">
                {stageDeals.length === 0 ? (
                  <div className="flex h-24 items-center justify-center rounded-lg border border-dashed border-[#E7ECF2] text-[11px] text-[#758397]">
                    Drop deal here
                  </div>
                ) : (
                  stageDeals.map((deal) => {
                    const contact = contacts.find((c) => c.id === deal.contactId);
                    const property = properties.find((p) => p.id === deal.propertyId);
                    const agent = users.find((u) => u.id === deal.assignedAgentId);

                    return (
                      <div
                        key={deal.id}
                        draggable={can('deals', 'edit')}
                        onDragStart={(e) => {
                          setDraggedDealId(deal.id);
                          e.dataTransfer.setData('text/plain', deal.id);
                        }}
                        className="cursor-grab rounded-xl border border-[#E7ECF2] bg-white p-3.5 shadow-[0_1px_2px_rgba(16,43,70,0.03)] hover:border-[#078C91]/40 hover:shadow-md transition-all active:cursor-grabbing"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => navigate(`/deals/${deal.id}`)}
                            className="text-left text-xs font-semibold text-[#172B45] hover:text-[#078C91] line-clamp-2"
                          >
                            {deal.title}
                          </button>
                        </div>

                        <div className="mt-2 font-display text-sm font-bold text-[#102B46] tabular-nums">
                          {formatINRCompact(deal.value)}
                        </div>

                        <div className="mt-2 space-y-1 text-[11px] text-[#758397]">
                          <div className="truncate font-medium text-[#172B45]">
                            {contact?.name || 'Customer'} · {property?.title || 'Property'}
                          </div>
                          <div className="flex items-center justify-between pt-1">
                            <span className="inline-flex items-center gap-1 truncate">
                              <User className="h-3 w-3 text-[#078C91]" />
                              {agent?.name?.split(' ')[0] || 'Agent'}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {formatDate(deal.expectedCloseDate, { month: 'short', day: '2-digit' })}
                            </span>
                          </div>
                        </div>

                        {can('deals', 'edit') && (
                          <div className="mt-2.5 border-t border-[#E7ECF2] pt-2">
                            <select
                              aria-label={`Move ${deal.title} stage`}
                              value={deal.stage}
                              onChange={(e) => moveDealToStage(deal, e.target.value)}
                              className="h-7 w-full rounded-md border border-[#E7ECF2] bg-[#F5F7FA] px-2 text-[11px] font-medium text-[#172B45] focus:border-[#078C91] focus:outline-none"
                            >
                              {DEAL_STAGES.map((s) => (
                                <option key={s.id} value={s.id}>
                                  Move: {s.label}
                                </option>
                              ))}
                            </select>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Closed Lost Reason Modal */}
      <Modal
        open={!!lostModalDeal}
        onClose={() => setLostModalDeal(null)}
        title="Mark Deal Closed Lost"
        subtitle={lostModalDeal?.title}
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
            <label className="mb-1 block text-xs font-semibold text-[#172B45]">
              Loss Reason *
            </label>
            <textarea
              required
              rows={3}
              value={lostReason}
              onChange={(e) => setLostReason(e.target.value)}
              placeholder="e.g., Price mismatch, opted for competing project, financing delayed..."
              className="w-full rounded-lg border border-[#E7ECF2] p-3 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setLostModalDeal(null)}
              className="rounded-lg border border-[#E7ECF2] px-3.5 py-2 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#E45B5B] px-4 py-2 text-xs font-semibold text-white"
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
        subtitle={wonPromptDeal?.title}
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-xs leading-relaxed text-[#758397]">
            Would you like to convert this Closed Won deal into a confirmed property booking and
            generate its payment schedule now?
          </p>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setWonPromptDeal(null)}
              className="rounded-lg border border-[#E7ECF2] px-3.5 py-2 text-xs font-semibold"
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
              className="rounded-lg bg-[#078C91] px-4 py-2 text-xs font-semibold text-white"
            >
              Create Booking
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
