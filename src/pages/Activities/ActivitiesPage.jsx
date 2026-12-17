import React, { useMemo, useState } from 'react';
import { CheckCircle2, Clock, Plus, Search } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import Modal from '../../components/common/Modal';
import { useCRM } from '../../context/CRMContext';
import { formatDateTime, formatTimeAgo } from '../../utils/formatters';

export default function ActivitiesPage({ defaultFilter = 'all' }) {
  const { activities, leads, createActivity, toggleActivityComplete } = useCRM();

  const [tab, setTab] = useState(defaultFilter); // all | followups | completed
  const [query, setQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const [form, setForm] = useState({
    type: 'Follow-up',
    title: '',
    description: '',
    relatedId: leads[0]?.id || '',
    dueAt: '2026-12-19T11:30',
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return activities.filter((a) => {
      if (tab === 'followups' && a.completed) return false;
      if (tab === 'completed' && !a.completed) return false;
      if (!q) return true;
      return (
        a.title.toLowerCase().includes(q) ||
        (a.description || '').toLowerCase().includes(q) ||
        (a.actorName || '').toLowerCase().includes(q)
      );
    });
  }, [activities, tab, query]);

  const handleCreate = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    createActivity({
      type: form.type,
      title: form.title.trim(),
      description: form.description.trim(),
      relatedType: 'lead',
      relatedId: form.relatedId,
      dueAt: form.dueAt,
      completed: false,
    });
    setModalOpen(false);
    setForm((f) => ({ ...f, title: '', description: '' }));
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title={defaultFilter === 'followups' ? 'Follow-ups Queue' : 'Activities & Follow-ups'}
        breadcrumbs={[{ label: 'Sales & Relationships', to: '/dashboard' }, { label: 'Activities' }]}
        actions={
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#078C91] px-4 py-2 text-xs font-semibold text-white hover:bg-[#06757a]"
          >
            <Plus className="h-4 w-4" />
            Log Activity / Task
          </button>
        }
      />

      <div className="flex flex-col gap-3 rounded-xl border border-[#E7ECF2] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex rounded-lg border border-[#E7ECF2] bg-[#F5F7FA] p-1">
          {[
            { id: 'all', label: 'All Activities' },
            { id: 'followups', label: 'Pending Follow-ups' },
            { id: 'completed', label: 'Completed' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                tab === t.id ? 'bg-white text-[#078C91] shadow-2xs' : 'text-[#758397]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#758397]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search activities..."
            className="h-9 w-full rounded-lg border border-[#E7ECF2] bg-[#F5F7FA]/60 pl-9 pr-3 text-xs focus:border-[#078C91] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div className="divide-y divide-[#E7ECF2] rounded-xl border border-[#E7ECF2] bg-white">
        {filtered.length === 0 ? (
          <div className="py-12 text-center text-xs text-[#758397]">
            No activities match this view.
          </div>
        ) : (
          filtered.map((act) => (
            <div
              key={act.id}
              className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-start gap-3">
                <button
                  type="button"
                  onClick={() => toggleActivityComplete(act.id)}
                  title={act.completed ? 'Mark pending' : 'Mark completed'}
                  className={`mt-0.5 rounded-full p-0.5 transition-colors ${
                    act.completed ? 'text-[#27A66A]' : 'text-[#758397] hover:text-[#078C91]'
                  }`}
                >
                  {act.completed ? (
                    <CheckCircle2 className="h-5 w-5" />
                  ) : (
                    <Clock className="h-5 w-5" />
                  )}
                </button>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`text-sm font-semibold ${
                        act.completed ? 'text-[#758397] line-through' : 'text-[#172B45]'
                      }`}
                    >
                      {act.title}
                    </span>
                    <span className="rounded bg-[#F5F7FA] px-2 py-0.5 text-[10px] font-semibold text-[#102B46] border border-[#E7ECF2]">
                      {act.type}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#758397]">{act.description}</p>
                  <div className="mt-1.5 text-[11px] text-[#758397]">
                    Owner: <strong className="text-[#172B45]">{act.actorName}</strong>
                    {act.dueAt && ` · Due: ${formatDateTime(act.dueAt)}`}
                  </div>
                </div>
              </div>
              <span className="shrink-0 text-xs text-[#758397]">
                {formatTimeAgo(act.timestamp)}
              </span>
            </div>
          ))
        )}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Log Activity or Follow-up">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold">Activity Type</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
              >
                <option value="Follow-up">Follow-up</option>
                <option value="Call">Call</option>
                <option value="Task">Task</option>
                <option value="Meeting">Meeting</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Due Date & Time</label>
              <input
                type="datetime-local"
                value={form.dueAt}
                onChange={(e) => setForm({ ...form, dueAt: e.target.value })}
                className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Subject *</label>
            <input
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g., Follow up with Priya Patel on site visit"
              className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Related Lead</label>
            <select
              value={form.relatedId}
              onChange={(e) => setForm({ ...form, relatedId: e.target.value })}
              className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
            >
              {leads.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name} ({l.code})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Notes</label>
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
              Save Task
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
