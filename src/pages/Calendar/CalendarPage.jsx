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
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const YEARS = [2025, 2026, 2027, 2028];

export default function CalendarPage() {
  const { siteVisits, activities, properties, contacts, users, createSiteVisit, updateSiteVisit } =
    useCRM();

  const [viewMode, setViewMode] = useState('month'); // month | week | day
  const [cursorDate, setCursorDate] = useState(new Date('2026-12-18T09:00:00'));
  const [typeFilter, setTypeFilter] = useState('All');
  const [agentFilter, setAgentFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('');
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
      agentId: v.agentId,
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
        agentId: users.find((u) => u.name === a.actorName)?.id || '',
        raw: a,
      }));

    return [...visits, ...tasks]
      .filter((ev) => {
        const matchType = typeFilter === 'All' || ev.type === typeFilter;
        const matchAgent = agentFilter === 'All' || ev.agentId === agentFilter;
        const matchStatus = statusFilter === 'All' || ev.status === statusFilter;
        const matchDate =
          !dateFilter ||
          `${ev.date.getFullYear()}-${String(ev.date.getMonth() + 1).padStart(2, '0')}-${String(
            ev.date.getDate()
          ).padStart(2, '0')}` === dateFilter;
        return matchType && matchAgent && matchStatus && matchDate;
      })
      .sort((a, b) => a.date - b.date);
  }, [siteVisits, activities, users, typeFilter, agentFilter, statusFilter, dateFilter]);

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
        title="Calendar"
        badge={`${combinedEvents.length} events`}
        actions={
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700"
          >
            <Plus className="h-4 w-4" />
            Schedule Event
          </button>
        }
      />

      {/* Toolbar & Filters */}
      <div className="rounded-xl border border-edge bg-surface p-3.5 sm:p-4 space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => shiftCursor(-1)}
              aria-label="Previous period"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-edge bg-surface text-ink hover:bg-canvas transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setDateFilter('');
                setCursorDate(new Date('2026-12-18T09:00:00'));
              }}
              className="h-8 rounded-lg border border-edge bg-surface px-3 text-xs font-semibold text-ink hover:bg-canvas transition-colors"
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => shiftCursor(1)}
              aria-label="Next period"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-edge bg-surface text-ink hover:bg-canvas transition-colors"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <h2 className="ml-2 font-display text-sm sm:text-base font-bold text-ink truncate">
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

          <div className="inline-flex w-full sm:w-auto rounded-lg border border-edge bg-canvas p-0.5">
            {['month', 'week', 'day'].map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setViewMode(mode)}
                className={`flex-1 sm:flex-initial rounded-md px-3.5 py-1.5 text-xs font-semibold capitalize transition-all ${
                  viewMode === mode
                    ? 'bg-surface text-teal-600 shadow-2xs'
                    : 'text-muted hover:text-ink'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 border-t border-edge pt-3 sm:grid-cols-3 lg:grid-cols-6">
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => {
              const val = e.target.value;
              setDateFilter(val);
              if (val) {
                setCursorDate(new Date(`${val}T09:00:00`));
              }
            }}
            aria-label="Filter by date"
            className="h-9 w-full rounded-lg border border-edge bg-canvas/60 px-2.5 text-xs font-medium text-ink focus:border-teal-600 focus:bg-surface focus:outline-none"
          />
          <select
            value={cursorDate.getMonth()}
            onChange={(e) => {
              setDateFilter('');
              const next = new Date(cursorDate);
              next.setMonth(Number(e.target.value));
              setCursorDate(next);
            }}
            aria-label="Select month"
            className="h-9 w-full rounded-lg border border-edge bg-canvas/60 px-2.5 text-xs font-medium text-ink focus:border-teal-600 focus:bg-surface focus:outline-none"
          >
            {MONTHS.map((m, idx) => (
              <option key={m} value={idx}>
                {m}
              </option>
            ))}
          </select>
          <select
            value={cursorDate.getFullYear()}
            onChange={(e) => {
              setDateFilter('');
              const next = new Date(cursorDate);
              next.setFullYear(Number(e.target.value));
              setCursorDate(next);
            }}
            aria-label="Select year"
            className="h-9 w-full rounded-lg border border-edge bg-canvas/60 px-2.5 text-xs font-medium text-ink focus:border-teal-600 focus:bg-surface focus:outline-none"
          >
            {YEARS.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            aria-label="Filter by event type"
            className="h-9 w-full rounded-lg border border-edge bg-canvas/60 px-2.5 text-xs font-medium text-ink focus:border-teal-600 focus:bg-surface focus:outline-none"
          >
            <option value="All">All Types</option>
            {['Site Visit', 'Follow-up', 'Call', 'Meeting', 'Task'].map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          <select
            value={agentFilter}
            onChange={(e) => setAgentFilter(e.target.value)}
            aria-label="Filter by advisor"
            className="h-9 w-full rounded-lg border border-edge bg-canvas/60 px-2.5 text-xs font-medium text-ink focus:border-teal-600 focus:bg-surface focus:outline-none"
          >
            <option value="All">All Advisors</option>
            {users.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
            className="h-9 w-full rounded-lg border border-edge bg-canvas/60 px-2.5 text-xs font-medium text-ink focus:border-teal-600 focus:bg-surface focus:outline-none"
          >
            <option value="All">All Statuses</option>
            {['Scheduled', 'Confirmed', 'Completed', 'Rescheduled', 'Cancelled'].map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        {(dateFilter || typeFilter !== 'All' || agentFilter !== 'All' || statusFilter !== 'All') && (
          <div className="flex items-center justify-between text-xs text-muted">
            <span>{combinedEvents.length} matching events</span>
            <button
              type="button"
              onClick={() => {
                setDateFilter('');
                setTypeFilter('All');
                setAgentFilter('All');
                setStatusFilter('All');
              }}
              className="font-semibold text-teal-600 hover:underline"
            >
              Reset filters
            </button>
          </div>
        )}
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
              <div className="rounded-xl border border-edge bg-white py-10 text-center text-xs text-muted">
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
                    className="flex w-full items-center justify-between gap-3 rounded-xl border border-edge bg-white p-3.5 text-left"
                  >
                    <div className="min-w-0">
                      <div className="text-[11px] font-semibold text-teal-600">
                        {formatDateTime(ev.date)}
                      </div>
                      <div className="mt-0.5 truncate text-xs font-semibold text-ink">
                        {ev.title}
                      </div>
                      <div className="truncate text-[11px] text-muted">{ev.location}</div>
                    </div>
                    <StatusBadge status={ev.status} size="xs" />
                  </button>
                ))
            )}
          </div>

          {/* Tablet / Desktop 7-Column Month Grid */}
          <div className="hidden sm:block overflow-x-auto rounded-xl border border-edge bg-white">
            <div className="min-w-[680px]">
              <div className="grid grid-cols-7 border-b border-edge bg-canvas/80">
                {WEEKDAYS.map((day) => (
                  <div
                    key={day}
                    className="px-3 py-2.5 text-center text-[11px] font-semibold uppercase tracking-wider text-muted"
                  >
                    {day}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-7 divide-x divide-y divide-edge">
                {monthDays.map((day) => {
                  const inMonth = day.getMonth() === cursorDate.getMonth();
                  const isToday = isSameDay(day, new Date('2026-12-18'));
                  const dayEvents = combinedEvents.filter((ev) => isSameDay(ev.date, day));

                  return (
                    <div
                      key={day.toISOString()}
                      className={`min-h-[88px] lg:min-h-[108px] p-2 ${inMonth ? 'bg-white' : 'bg-canvas/50'}`}
                    >
                      <div className="mb-1.5 flex items-center justify-between">
                        <span
                          className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold ${
                            isToday
                              ? 'bg-teal-600 text-white'
                              : inMonth
                              ? 'text-ink'
                              : 'text-muted/60'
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
                                ? 'bg-teal-600/12 text-teal-600 hover:bg-teal-600/20'
                                : 'bg-warning/15 text-warning-dark hover:bg-warning/25'
                            }`}
                          >
                            {ev.title}
                          </button>
                        ))}
                        {dayEvents.length > 3 && (
                          <div className="px-1 text-[10px] font-medium text-muted">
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
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-7">
          {weekDays.map((day) => {
            const isToday = isSameDay(day, new Date('2026-12-18'));
            const dayEvents = combinedEvents.filter((ev) => isSameDay(ev.date, day));
            return (
              <div
                key={day.toISOString()}
                className={`rounded-xl border bg-white p-3 min-h-[160px] lg:min-h-[260px] ${
                  isToday ? 'border-teal-600' : 'border-edge'
                }`}
              >
                <div className="mb-3 border-b border-edge pb-2">
                  <div className="text-[11px] font-semibold uppercase text-muted">
                    {day.toLocaleDateString('en-IN', { weekday: 'short' })}
                  </div>
                  <div className="font-display text-lg font-bold text-ink">
                    {day.getDate()}
                  </div>
                </div>
                <div className="space-y-2">
                  {dayEvents.length === 0 ? (
                    <p className="text-[11px] text-muted">No events</p>
                  ) : (
                    dayEvents.map((ev) => (
                      <button
                        key={ev.id}
                        type="button"
                        onClick={() => setSelectedEvent(ev)}
                        className="w-full rounded-lg border border-edge bg-canvas/70 p-2 text-left hover:border-teal-600/40"
                      >
                        <div className="text-[10px] font-semibold text-teal-600">
                          {ev.date.toLocaleTimeString('en-IN', {
                            hour: '2-digit',
                            minute: '2-digit',
                            hour12: true,
                          })}
                        </div>
                        <div className="mt-0.5 text-xs font-semibold text-ink line-clamp-2">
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
        <div className="rounded-xl border border-edge bg-white p-5">
          <div className="divide-y divide-edge">
            {combinedEvents.filter((ev) => isSameDay(ev.date, cursorDate)).length === 0 ? (
              <div className="py-12 text-center text-sm text-muted">
                No visits or follow-ups scheduled for this day.
              </div>
            ) : (
              combinedEvents
                .filter((ev) => isSameDay(ev.date, cursorDate))
                .map((ev) => (
                  <div
                    key={ev.id}
                    onClick={() => setSelectedEvent(ev)}
                    className="flex cursor-pointer items-center justify-between gap-4 py-3.5 hover:bg-canvas/60 px-2 rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-600/10 text-teal-600">
                        <CalendarIcon className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-ink">{ev.title}</div>
                        <div className="mt-0.5 flex items-center gap-3 text-xs text-muted">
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
        footer={
          selectedEvent?.kind === 'visit' && (
            <>
              <button
                type="button"
                onClick={() => {
                  updateSiteVisit(selectedEvent.id, { status: 'Completed' });
                  setSelectedEvent(null);
                }}
                className="rounded-lg bg-success px-3.5 py-2 text-xs font-semibold text-white hover:bg-success-dark"
              >
                Mark Completed
              </button>
              <button
                type="button"
                onClick={() => {
                  updateSiteVisit(selectedEvent.id, { status: 'Cancelled' });
                  setSelectedEvent(null);
                }}
                className="rounded-lg border border-danger/30 px-3.5 py-2 text-xs font-semibold text-danger hover:bg-danger/10"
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
              <span className="text-muted">Type</span>
              <span className="font-medium text-ink">{selectedEvent.type}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted">Status</span>
              <StatusBadge status={selectedEvent.status} />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted">Location / Owner</span>
              <span className="font-medium text-ink">{selectedEvent.location}</span>
            </div>
            {selectedEvent.raw?.notes && (
              <div className="rounded-lg bg-canvas p-3 text-xs text-ink">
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
            <label className="mb-1 block text-xs font-semibold text-ink">
              Event Title *
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="h-10 w-full rounded-lg border border-edge px-3 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink">Event Type</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="h-10 w-full rounded-lg border border-edge px-3 text-sm focus:border-teal-600 focus:outline-none"
              >
                <option value="Site Visit">Site Visit</option>
                <option value="Client Meeting">Client Meeting</option>
                <option value="Property Presentation">Property Presentation</option>
                <option value="Call">Call</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink">
                Date & Time *
              </label>
              <input
                type="datetime-local"
                required
                value={form.scheduledAt}
                onChange={(e) => setForm({ ...form, scheduledAt: e.target.value })}
                className="h-10 w-full rounded-lg border border-edge px-3 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink">Customer</label>
              <select
                value={form.contactId}
                onChange={(e) => setForm({ ...form, contactId: e.target.value })}
                className="h-10 w-full rounded-lg border border-edge px-3 text-sm focus:border-teal-600 focus:outline-none"
              >
                {contacts.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink">Property</label>
              <select
                value={form.propertyId}
                onChange={(e) => setForm({ ...form, propertyId: e.target.value })}
                className="h-10 w-full rounded-lg border border-edge px-3 text-sm focus:border-teal-600 focus:outline-none"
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
            <label className="mb-1 block text-xs font-semibold text-ink">Location</label>
            <input
              type="text"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="h-10 w-full rounded-lg border border-edge px-3 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="rounded-lg border border-edge px-4 py-2 text-xs font-semibold text-ink"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700"
            >
              Schedule Event
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
