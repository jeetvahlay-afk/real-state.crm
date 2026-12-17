import React, { useMemo, useState } from 'react';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Plus,
} from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import { useCRM } from '../../context/CRMContext';
import { formatDateTime } from '../../utils/formatters';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function CalendarPage() {
  const { siteVisits, activities, properties, contacts, users, createSiteVisit, updateSiteVisit } =
    useCRM();

  const [viewMode, setViewMode] = useState('month'); // month | week | day
  const [cursorDate, setCursorDate] = useState(new Date('2026-12-18T09:00:00'));
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [createOpen, setCreateOpen] = useState(false);

  const [form, setForm] = useState({
    title: '',
    type: 'Site Visit',
    contactId: contacts[0]?.id || '',
    propertyId: properties[0]?.id || '',
    agentId: users[2]?.id || users[0]?.id || '',
    scheduledAt: '2026-12-22T11:00',
    location: 'Ahmedabad',
    notes: '',
  });

  const combinedEvents = useMemo(() => {
    const visits = siteVisits.map((v) => ({
      id: v.id,
      kind: 'visit',
      title: v.title,
      type: v.type || 'Site Visit',
      date: new Date(v.scheduledAt),
      status: v.status,
      location: v.location,
      raw: v,
    }));

    const tasks = activities
      .filter((a) => a.dueAt)
      .map((a) => ({
        id: a.id,
        kind: 'task',
        title: a.title,
        type: a.type,
        date: new Date(a.dueAt),
        status: a.completed ? 'Completed' : 'Scheduled',
        location: a.actorName,
        raw: a,
      }));

    return [...visits, ...tasks].sort((a, b) => a.date - b.date);
  }, [siteVisits, activities]);

  // Build Month Grid
  const monthDays = useMemo(() => {
    const year = cursorDate.getFullYear();
    const month = cursorDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const startOffset = (firstDay.getDay() + 6) % 7; // Mon=0
    const startDate = new Date(year, month, 1 - startOffset);
    return Array.from({ length: 35 }, (_, idx) => {
      const d = new Date(startDate);
      d.setDate(startDate.getDate() + idx);
      return d;
    });
  }, [cursorDate]);

  const weekDays = useMemo(() => {
    const d = new Date(cursorDate);
    const offset = (d.getDay() + 6) % 7;
    const monday = new Date(d);
    monday.setDate(d.getDate() - offset);
    return Array.from({ length: 7 }, (_, i) => {
      const day = new Date(monday);
      day.setDate(monday.getDate() + i);
      return day;
    });
  }, [cursorDate]);

  const isSameDay = (a, b) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();

  const shiftCursor = (dir) => {
    const next = new Date(cursorDate);
    if (viewMode === 'month') next.setMonth(next.getMonth() + dir);
    else if (viewMode === 'week') next.setDate(next.getDate() + dir * 7);
    else next.setDate(next.getDate() + dir);
    setCursorDate(next);
  };

  const handleCreate = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    createSiteVisit(form);
    setCreateOpen(false);
    setForm((f) => ({ ...f, title: '', notes: '' }));
  };

  const monthTitle = cursorDate.toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="space-y-5">
      <PageHeader
        title="Calendar & Schedule"
        breadcrumbs={[{ label: 'Workspace', to: '/dashboard' }, { label: 'Calendar' }]}
        actions={
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#078C91] px-4 py-2 text-xs font-semibold text-white hover:bg-[#06757a]"
          >
            <Plus className="h-4 w-4" />
            Schedule Event
          </button>
        }
      />

      {/* Toolbar */}
      <div className="flex flex-col gap-3 rounded-xl border border-[#E7ECF2] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => shiftCursor(-1)}
            aria-label="Previous period"
            className="rounded-lg border border-[#E7ECF2] p-1.5 text-[#172B45] hover:bg-[#F5F7FA]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setCursorDate(new Date('2026-12-18T09:00:00'))}
            className="rounded-lg border border-[#E7ECF2] px-3 py-1.5 text-xs font-semibold text-[#172B45] hover:bg-[#F5F7FA]"
          >
            Today
          </button>
          <button
            type="button"
            onClick={() => shiftCursor(1)}
            aria-label="Next period"
            className="rounded-lg border border-[#E7ECF2] p-1.5 text-[#172B45] hover:bg-[#F5F7FA]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <h2 className="ml-2 font-display text-base font-semibold text-[#172B45]">
            {viewMode === 'day'
              ? cursorDate.toLocaleDateString('en-IN', {
                  weekday: 'long',
                  day: '2-digit',
                  month: 'long',
                  year: 'numeric',
                })
              : monthTitle}
          </h2>
        </div>

        <div className="inline-flex rounded-lg border border-[#E7ECF2] bg-[#F5F7FA] p-1">
          {['month', 'week', 'day'].map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setViewMode(mode)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold capitalize transition-colors ${
                viewMode === mode
                  ? 'bg-white text-[#078C91] shadow-2xs'
                  : 'text-[#758397] hover:text-[#172B45]'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      {/* Month View */}
      {viewMode === 'month' && (
        <>
          {/* Mobile Compact Agenda List */}
          <div className="space-y-2.5 sm:hidden">
            {combinedEvents.filter(
              (ev) =>
                ev.date.getMonth() === cursorDate.getMonth() &&
                ev.date.getFullYear() === cursorDate.getFullYear()
            ).length === 0 ? (
              <div className="rounded-xl border border-[#E7ECF2] bg-white py-10 text-center text-xs text-[#758397]">
                No events scheduled in {monthTitle}.
              </div>
            ) : (
              combinedEvents
                .filter(
                  (ev) =>
                    ev.date.getMonth() === cursorDate.getMonth() &&
                    ev.date.getFullYear() === cursorDate.getFullYear()
                )
                .map((ev) => (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => setSelectedEvent(ev)}
                    className="flex w-full items-center justify-between gap-3 rounded-xl border border-[#E7ECF2] bg-white p-3.5 text-left"
                  >
                    <div className="min-w-0">
                      <div className="text-[11px] font-semibold text-[#078C91]">
                        {formatDateTime(ev.date)}
                      </div>
                      <div className="mt-0.5 truncate text-xs font-semibold text-[#172B45]">
                        {ev.title}
                      </div>
                      <div className="truncate text-[11px] text-[#758397]">{ev.location}</div>
                    </div>
                    <StatusBadge status={ev.status} size="xs" />
                  </button>
                ))
            )}
          </div>

          {/* Tablet / Desktop 7-Column Month Grid */}
          <div className="hidden sm:block overflow-x-auto rounded-xl border border-[#E7ECF2] bg-white">
            <div className="min-w-[680px]">
              <div className="grid grid-cols-7 border-b border-[#E7ECF2] bg-[#F5F7FA]/80">
                {WEEKDAYS.map((day) => (
                  <div
                    key={day}
                    className="px-3 py-2.5 text-center text-[11px] font-semibold uppercase tracking-wider text-[#758397]"
                  >
                    {day}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-7 divide-x divide-y divide-[#E7ECF2]">
                {monthDays.map((day) => {
                  const inMonth = day.getMonth() === cursorDate.getMonth();
                  const isToday = isSameDay(day, new Date('2026-12-18'));
                  const dayEvents = combinedEvents.filter((ev) => isSameDay(ev.date, day));

                  return (
                    <div
                      key={day.toISOString()}
                      className={`min-h-[108px] p-2 ${inMonth ? 'bg-white' : 'bg-[#F5F7FA]/50'}`}
                    >
                      <div className="mb-1.5 flex items-center justify-between">
                        <span
                          className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold ${
                            isToday
                              ? 'bg-[#078C91] text-white'
                              : inMonth
                              ? 'text-[#172B45]'
                              : 'text-[#758397]/60'
                          }`}
                        >
                          {day.getDate()}
                        </span>
                      </div>
                      <div className="space-y-1">
                        {dayEvents.slice(0, 3).map((ev) => (
                          <button
                            key={ev.id}
                            type="button"
                            onClick={() => setSelectedEvent(ev)}
                            className={`block w-full truncate rounded px-1.5 py-1 text-left text-[11px] font-medium transition-colors ${
                              ev.kind === 'visit'
                                ? 'bg-[#078C91]/12 text-[#078C91] hover:bg-[#078C91]/20'
                                : 'bg-[#F2A23A]/15 text-[#B86E08] hover:bg-[#F2A23A]/25'
                            }`}
                          >
                            {ev.title}
                          </button>
                        ))}
                        {dayEvents.length > 3 && (
                          <div className="px-1 text-[10px] font-medium text-[#758397]">
                            +{dayEvents.length - 3} more
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </>
      )}

      {/* Week View */}
      {viewMode === 'week' && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-7">
          {weekDays.map((day) => {
            const isToday = isSameDay(day, new Date('2026-12-18'));
            const dayEvents = combinedEvents.filter((ev) => isSameDay(ev.date, day));
            return (
              <div
                key={day.toISOString()}
                className={`rounded-xl border bg-white p-3 min-h-[260px] ${
                  isToday ? 'border-[#078C91]' : 'border-[#E7ECF2]'
                }`}
              >
                <div className="mb-3 border-b border-[#E7ECF2] pb-2">
                  <div className="text-[11px] font-semibold uppercase text-[#758397]">
                    {day.toLocaleDateString('en-IN', { weekday: 'short' })}
                  </div>
                  <div className="font-display text-lg font-bold text-[#172B45]">
                    {day.getDate()}
                  </div>
                </div>
                <div className="space-y-2">
                  {dayEvents.length === 0 ? (
                    <p className="text-[11px] text-[#758397]">No events</p>
                  ) : (
                    dayEvents.map((ev) => (
                      <button
                        key={ev.id}
                        type="button"
                        onClick={() => setSelectedEvent(ev)}
                        className="w-full rounded-lg border border-[#E7ECF2] bg-[#F5F7FA]/70 p-2 text-left hover:border-[#078C91]/40"
                      >
                        <div className="text-[10px] font-semibold text-[#078C91]">
                          {ev.date.toLocaleTimeString('en-IN', {
                            hour: '2-digit',
                            minute: '2-digit',
                            hour12: true,
                          })}
                        </div>
                        <div className="mt-0.5 text-xs font-semibold text-[#172B45] line-clamp-2">
                          {ev.title}
                        </div>
                      </button>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Day View */}
      {viewMode === 'day' && (
        <div className="rounded-xl border border-[#E7ECF2] bg-white p-5">
          <div className="divide-y divide-[#E7ECF2]">
            {combinedEvents.filter((ev) => isSameDay(ev.date, cursorDate)).length === 0 ? (
              <div className="py-12 text-center text-sm text-[#758397]">
                No visits or follow-ups scheduled for this day.
              </div>
            ) : (
              combinedEvents
                .filter((ev) => isSameDay(ev.date, cursorDate))
                .map((ev) => (
                  <div
                    key={ev.id}
                    onClick={() => setSelectedEvent(ev)}
                    className="flex cursor-pointer items-center justify-between gap-4 py-3.5 hover:bg-[#F5F7FA]/60 px-2 rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#078C91]/10 text-[#078C91]">
                        <CalendarIcon className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-[#172B45]">{ev.title}</div>
                        <div className="mt-0.5 flex items-center gap-3 text-xs text-[#758397]">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5" />
                            {formatDateTime(ev.date)}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5" />
                            {ev.location}
                          </span>
                        </div>
                      </div>
                    </div>
                    <StatusBadge status={ev.status} />
                  </div>
                ))
            )}
          </div>
        </div>
      )}

      {/* Event Detail Modal */}
      <Modal
        open={!!selectedEvent}
        onClose={() => setSelectedEvent(null)}
        title={selectedEvent?.title || 'Event Details'}
        subtitle={selectedEvent ? formatDateTime(selectedEvent.date) : ''}
        footer={
          selectedEvent?.kind === 'visit' && (
            <>
              <button
                type="button"
                onClick={() => {
                  updateSiteVisit(selectedEvent.id, { status: 'Completed' });
                  setSelectedEvent(null);
                }}
                className="rounded-lg bg-[#27A66A] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1f8b58]"
              >
                Mark Completed
              </button>
              <button
                type="button"
                onClick={() => {
                  updateSiteVisit(selectedEvent.id, { status: 'Cancelled' });
                  setSelectedEvent(null);
                }}
                className="rounded-lg border border-[#E45B5B]/30 px-3.5 py-2 text-xs font-semibold text-[#E45B5B] hover:bg-[#E45B5B]/10"
              >
                Cancel Visit
              </button>
            </>
          )
        }
      >
        {selectedEvent && (
          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-[#758397]">Type</span>
              <span className="font-medium text-[#172B45]">{selectedEvent.type}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#758397]">Status</span>
              <StatusBadge status={selectedEvent.status} />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#758397]">Location / Owner</span>
              <span className="font-medium text-[#172B45]">{selectedEvent.location}</span>
            </div>
            {selectedEvent.raw?.notes && (
              <div className="rounded-lg bg-[#F5F7FA] p-3 text-xs text-[#172B45]">
                {selectedEvent.raw.notes}
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Schedule Event Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Schedule Site Visit or Meeting"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#172B45]">
              Event Title *
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g., Site Visit – Skyline Towers"
              className="h-10 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm focus:border-[#078C91] focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#172B45]">Event Type</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="h-10 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm focus:border-[#078C91] focus:outline-none"
              >
                <option value="Site Visit">Site Visit</option>
                <option value="Client Meeting">Client Meeting</option>
                <option value="Property Presentation">Property Presentation</option>
                <option value="Call">Call</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#172B45]">
                Date & Time *
              </label>
              <input
                type="datetime-local"
                required
                value={form.scheduledAt}
                onChange={(e) => setForm({ ...form, scheduledAt: e.target.value })}
                className="h-10 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm focus:border-[#078C91] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#172B45]">Customer</label>
              <select
                value={form.contactId}
                onChange={(e) => setForm({ ...form, contactId: e.target.value })}
                className="h-10 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm focus:border-[#078C91] focus:outline-none"
              >
                {contacts.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#172B45]">Property</label>
              <select
                value={form.propertyId}
                onChange={(e) => setForm({ ...form, propertyId: e.target.value })}
                className="h-10 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm focus:border-[#078C91] focus:outline-none"
              >
                {properties.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title} ({p.city})
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#172B45]">Location</label>
            <input
              type="text"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="h-10 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm focus:border-[#078C91] focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="rounded-lg border border-[#E7ECF2] px-4 py-2 text-xs font-semibold text-[#172B45]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#078C91] px-4 py-2 text-xs font-semibold text-white hover:bg-[#06757a]"
            >
              Schedule Event
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
