import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  CalendarPlus,
  CheckCheck,
  ChevronDown,
  Command,
  Handshake,
  Home,
  LogOut,
  Menu,
  Search,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useCRM } from '../../context/CRMContext';
import { useDebouncedValue } from '../../utils/performance';
import { formatINRCompact, getInitials } from '../../utils/formatters';

export default function Topbar({ onOpenMobileMenu }) {
  const navigate = useNavigate();
  const {
    leads,
    contacts,
    properties,
    deals,
    projects,
    brokers,
    notifications,
    markAllNotificationsRead,
    markNotificationRead,
    activeUser,
    activeRole,
    logoutUser,
  } = useCRM();

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedQuery = useDebouncedValue(searchQuery, 150);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const searchInputRef = useRef(null);
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  const unreadCount = notifications.filter((n) => n.unread).length;

  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = e.target?.tagName;
      const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target?.isContentEditable;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      } else if (e.key === '/' && !isTyping && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        setSearchOpen(true);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
        setNotifOpen(false);
        setProfileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 40);
    }
  }, [searchOpen]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const searchResults = useMemo(() => {
    const q = debouncedQuery.trim().toLowerCase();
    if (!q) return [];
    const results = [];

    leads
      .filter(
        (l) =>
          l.name.toLowerCase().includes(q) ||
          l.phone.toLowerCase().includes(q) ||
          l.code.toLowerCase().includes(q)
      )
      .slice(0, 4)
      .forEach((l) =>
        results.push({
          id: l.id,
          group: 'Lead',
          title: l.name,
          subtitle: `${l.code} · ${l.status} · ${l.preferredLocations.join(', ')}`,
          route: `/leads/${l.id}`,
        })
      );

    properties
      .filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.city.toLowerCase().includes(q) ||
          p.locality.toLowerCase().includes(q) ||
          p.code.toLowerCase().includes(q)
      )
      .slice(0, 4)
      .forEach((p) =>
        results.push({
          id: p.id,
          group: 'Property',
          title: p.title,
          subtitle: `${p.locality}, ${p.city} · ${formatINRCompact(p.price)}`,
          route: `/properties/${p.id}`,
        })
      );

    contacts
      .filter((c) => c.name.toLowerCase().includes(q) || c.phone.toLowerCase().includes(q))
      .slice(0, 3)
      .forEach((c) =>
        results.push({
          id: c.id,
          group: 'Contact',
          title: c.name,
          subtitle: `${c.types.join(', ')} · ${c.city}`,
          route: `/contacts/${c.id}`,
        })
      );

    deals
      .filter((d) => d.title.toLowerCase().includes(q) || d.code.toLowerCase().includes(q))
      .slice(0, 3)
      .forEach((d) =>
        results.push({
          id: d.id,
          group: 'Deal',
          title: d.title,
          subtitle: `${d.stage} · ${formatINRCompact(d.value)}`,
          route: `/deals/${d.id}`,
        })
      );

    projects
      .filter((p) => p.name.toLowerCase().includes(q) || p.city.toLowerCase().includes(q))
      .slice(0, 2)
      .forEach((p) =>
        results.push({
          id: p.id,
          group: 'Project',
          title: p.name,
          subtitle: `${p.locality}, ${p.city} · ${p.status}`,
          route: `/projects/${p.id}`,
        })
      );

    brokers
      .filter((b) => b.name.toLowerCase().includes(q) || b.companyName.toLowerCase().includes(q))
      .slice(0, 2)
      .forEach((b) =>
        results.push({
          id: b.id,
          group: 'Broker',
          title: b.name,
          subtitle: `${b.companyName} · ${b.city}`,
          route: `/brokers`,
        })
      );

    return results;
  }, [debouncedQuery, leads, properties, contacts, deals, projects, brokers]);

  const quickActions = [
    { label: 'New Lead', icon: UserPlus, route: '/leads?create=1' },
    { label: 'New Property', icon: Home, route: '/properties?create=1' },
    { label: 'New Contact', icon: Users, route: '/contacts?create=1' },
    { label: 'New Deal', icon: Handshake, route: '/deals?create=1' },
    { label: 'Schedule Site Visit', icon: CalendarPlus, route: '/site-visits?create=1' },
  ];

  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-2 sm:gap-4 border-b border-edge bg-white px-3 sm:px-6 lg:px-7">
        {/* Left: Mobile Trigger & Global Search */}
        <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="shrink-0 rounded-lg border border-edge p-2 text-ink hover:bg-canvas lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="flex h-10 min-w-0 flex-1 max-w-md items-center justify-between rounded-lg border border-edge bg-canvas/80 px-2.5 sm:px-3.5 text-xs sm:text-sm text-muted hover:border-teal-600/40 hover:bg-white transition-all"
          >
            <span className="flex min-w-0 items-center gap-2 truncate">
              <Search className="h-4 w-4 shrink-0 text-muted" />
              <span className="truncate sm:hidden">Search CRM...</span>
              <span className="hidden truncate sm:inline">Search properties, leads, or customers...</span>
            </span>
            <kbd className="hidden sm:inline-flex shrink-0 items-center gap-0.5 rounded border border-edge bg-white px-1.5 py-0.5 text-[11px] font-medium text-muted">
              <Command className="h-3 w-3" />K
            </kbd>
          </button>
        </div>

        {/* Right: Notifications, Quick Create, Profile */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">

          {/* Notifications Dropdown */}
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => setNotifOpen((o) => !o)}
              aria-label="Notifications"
              className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-edge bg-white text-ink hover:bg-canvas transition-colors"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-danger px-1 text-[10px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-[calc(100vw-1.5rem)] max-w-sm rounded-xl border border-edge bg-white shadow-xl z-50">
                <div className="flex items-center justify-between border-b border-edge px-4 py-3">
                  <div>
                    <h3 className="text-sm font-semibold text-ink">Notifications</h3>
                  </div>
                  <button
                    type="button"
                    onClick={markAllNotificationsRead}
                    className="inline-flex items-center gap-1 text-xs font-medium text-teal-600 hover:underline"
                  >
                    <CheckCheck className="h-3.5 w-3.5" />
                    Mark all read
                  </button>
                </div>
                <div className="max-h-80 divide-y divide-edge overflow-y-auto">
                  {notifications.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => {
                        markNotificationRead(n.id);
                        setNotifOpen(false);
                        if (n.route) navigate(n.route);
                      }}
                      className={`flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-canvas ${
                        n.unread ? 'bg-teal-600/[0.04]' : ''
                      }`}
                    >
                      <span
                        className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                          n.unread ? 'bg-teal-600' : 'bg-transparent'
                        }`}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-xs font-semibold text-ink">
                            {n.title}
                          </span>
                          <span className="shrink-0 text-[10px] text-muted">{n.timeLabel}</span>
                        </div>
                        <p className="mt-0.5 text-xs text-muted line-clamp-2">{n.message}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Profile Popover (Quick Create + Logout) */}
          <div className="relative" ref={profileRef}>
            <button
              type="button"
              onClick={() => setProfileOpen((o) => !o)}
              className="flex items-center gap-2 rounded-lg border border-edge bg-white p-1 pr-2 hover:bg-canvas transition-colors"
            >
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-teal-600 text-[11px] font-bold text-white">
                {getInitials(activeUser?.name)}
              </div>
              <div className="hidden md:block text-left">
                <div className="text-xs font-semibold leading-none text-ink">
                  {activeUser?.name}
                </div>
                <div className="mt-0.5 text-[10px] leading-none text-muted">
                  {activeUser?.title || activeRole?.name}
                </div>
              </div>
              <ChevronDown className="h-3.5 w-3.5 text-muted" />
            </button>

            {profileOpen && (
              <div className="absolute right-0 top-full mt-2 w-60 rounded-xl border border-edge bg-white p-2 shadow-xl z-50">
                <div className="border-b border-edge px-2.5 pb-2 mb-1.5">
                  <div className="text-xs font-semibold text-ink">{activeUser?.name}</div>
                  <div className="text-[11px] text-muted">{activeUser?.email}</div>
                  <div className="mt-1 inline-block rounded bg-teal-600/10 px-2 py-0.5 text-[10px] font-semibold text-teal-600">
                    {activeRole?.name}
                  </div>
                </div>

                <div className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted">
                  New
                </div>
                <div className="space-y-0.5">
                  {quickActions.map((act) => {
                    const Icon = act.icon;
                    return (
                      <button
                        key={act.label}
                        type="button"
                        onClick={() => {
                          setProfileOpen(false);
                          navigate(act.route);
                        }}
                        className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-ink hover:bg-canvas hover:text-teal-600 transition-colors"
                      >
                        <Icon className="h-3.5 w-3.5 text-muted" />
                        <span>{act.label}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-2 border-t border-edge pt-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      logoutUser();
                      navigate('/login');
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-danger hover:bg-danger/10 transition-colors"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Logout</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Global Search Modal (Cmd/Ctrl + K) */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-navy-950/55 pt-20 p-4 backdrop-blur-[1px]"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="w-full max-w-xl overflow-hidden rounded-2xl border border-edge bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-edge px-4 py-3">
              <Search className="h-4 w-4 text-teal-600" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search..."
                className="w-full bg-transparent text-sm text-ink placeholder:text-muted focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="text-xs text-muted hover:text-ink"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="rounded-md p-1 text-muted hover:bg-canvas"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-96 overflow-y-auto p-2">
              {!searchQuery.trim() ? null : searchResults.length === 0 ? (
                <div className="px-3 py-8 text-center text-xs text-muted">
                  No records match &ldquo;{searchQuery}&rdquo;.
                </div>
              ) : (
                <div className="space-y-1">
                  {searchResults.map((item) => (
                    <button
                      key={`${item.group}-${item.id}`}
                      type="button"
                      onClick={() => {
                        setSearchOpen(false);
                        setSearchQuery('');
                        navigate(item.route);
                      }}
                      className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left hover:bg-canvas transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-sm font-medium text-ink">
                          {item.title}
                        </div>
                        <div className="truncate text-xs text-muted">{item.subtitle}</div>
                      </div>
                      <span className="ml-3 shrink-0 rounded-md border border-edge bg-canvas px-2 py-0.5 text-[11px] font-medium text-navy-900">
                        {item.group}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
