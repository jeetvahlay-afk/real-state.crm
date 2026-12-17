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
  Plus,
  Search,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useCRM } from '../../context/CRMContext';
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
    users,
    roles,
    switchActiveUser,
    logoutUser,
  } = useCRM();

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const searchInputRef = useRef(null);
  const notifRef = useRef(null);
  const createRef = useRef(null);
  const profileRef = useRef(null);

  const unreadCount = notifications.filter((n) => n.unread).length;

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
        setNotifOpen(false);
        setCreateOpen(false);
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
      if (createRef.current && !createRef.current.contains(e.target)) setCreateOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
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
  }, [searchQuery, leads, properties, contacts, deals, projects, brokers]);

  const quickActions = [
    { label: 'New Lead', icon: UserPlus, route: '/leads?create=1' },
    { label: 'New Property', icon: Home, route: '/properties?create=1' },
    { label: 'New Contact', icon: Users, route: '/contacts?create=1' },
    { label: 'New Deal', icon: Handshake, route: '/deals?create=1' },
    { label: 'Schedule Site Visit', icon: CalendarPlus, route: '/site-visits?create=1' },
  ];

  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-2 sm:gap-4 border-b border-[#E7ECF2] bg-white px-3 sm:px-6 lg:px-7">
        {/* Left: Mobile Trigger & Global Search */}
        <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="shrink-0 rounded-lg border border-[#E7ECF2] p-2 text-[#172B45] hover:bg-[#F5F7FA] lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="flex h-10 min-w-0 flex-1 max-w-md items-center justify-between rounded-lg border border-[#E7ECF2] bg-[#F5F7FA]/80 px-2.5 sm:px-3.5 text-xs sm:text-sm text-[#758397] hover:border-[#078C91]/40 hover:bg-white transition-all"
          >
            <span className="flex min-w-0 items-center gap-2 truncate">
              <Search className="h-4 w-4 shrink-0 text-[#758397]" />
              <span className="truncate sm:hidden">Search CRM...</span>
              <span className="hidden truncate sm:inline">Search properties, leads, or customers...</span>
            </span>
            <kbd className="hidden sm:inline-flex shrink-0 items-center gap-0.5 rounded border border-[#E7ECF2] bg-white px-1.5 py-0.5 text-[11px] font-medium text-[#758397]">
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
              className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-[#E7ECF2] bg-white text-[#172B45] hover:bg-[#F5F7FA] transition-colors"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#E45B5B] px-1 text-[10px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-[calc(100vw-1.5rem)] max-w-sm rounded-xl border border-[#E7ECF2] bg-white shadow-xl z-50">
                <div className="flex items-center justify-between border-b border-[#E7ECF2] px-4 py-3">
                  <div>
                    <h3 className="text-sm font-semibold text-[#172B45]">Notifications</h3>
                    <p className="text-[11px] text-[#758397]">{unreadCount} unread updates</p>
                  </div>
                  <button
                    type="button"
                    onClick={markAllNotificationsRead}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#078C91] hover:underline"
                  >
                    <CheckCheck className="h-3.5 w-3.5" />
                    Mark all read
                  </button>
                </div>
                <div className="max-h-80 divide-y divide-[#E7ECF2] overflow-y-auto">
                  {notifications.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => {
                        markNotificationRead(n.id);
                        setNotifOpen(false);
                        if (n.route) navigate(n.route);
                      }}
                      className={`flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-[#F5F7FA] ${
                        n.unread ? 'bg-[#078C91]/[0.04]' : ''
                      }`}
                    >
                      <span
                        className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                          n.unread ? 'bg-[#078C91]' : 'bg-transparent'
                        }`}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-xs font-semibold text-[#172B45]">
                            {n.title}
                          </span>
                          <span className="shrink-0 text-[10px] text-[#758397]">{n.timeLabel}</span>
                        </div>
                        <p className="mt-0.5 text-xs text-[#758397] line-clamp-2">{n.message}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Quick Create Button */}
          <div className="relative" ref={createRef}>
            <button
              type="button"
              onClick={() => setCreateOpen((o) => !o)}
              className="inline-flex h-9 items-center gap-1 rounded-lg bg-[#078C91] px-2.5 sm:px-3.5 text-xs font-semibold text-white shadow-sm hover:bg-[#06757a] transition-colors"
            >
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">New</span>
              <ChevronDown className="h-3.5 w-3.5 opacity-80" />
            </button>

            {createOpen && (
              <div className="absolute right-0 mt-2 w-52 rounded-xl border border-[#E7ECF2] bg-white p-1.5 shadow-xl z-50">
                {quickActions.map((act) => {
                  const Icon = act.icon;
                  return (
                    <button
                      key={act.label}
                      type="button"
                      onClick={() => {
                        setCreateOpen(false);
                        navigate(act.route);
                      }}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-[#172B45] hover:bg-[#F5F7FA] hover:text-[#078C91] transition-colors"
                    >
                      <Icon className="h-4 w-4 text-[#758397]" />
                      <span>{act.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Profile & Role Switcher */}
          <div className="relative" ref={profileRef}>
            <button
              type="button"
              onClick={() => setProfileOpen((o) => !o)}
              className="flex items-center gap-2 rounded-lg border border-[#E7ECF2] bg-white p-1 pr-2 hover:bg-[#F5F7FA] transition-colors"
            >
              <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[#102B46] text-[11px] font-bold text-white">
                {getInitials(activeUser?.name)}
              </div>
              <div className="hidden md:block text-left">
                <div className="text-xs font-semibold leading-none text-[#172B45]">
                  {activeUser?.name}
                </div>
                <div className="mt-0.5 text-[10px] leading-none text-[#758397]">
                  {activeRole?.name}
                </div>
              </div>
              <ChevronDown className="h-3.5 w-3.5 text-[#758397]" />
            </button>

            {profileOpen && (
              <div className="absolute right-0 mt-2 w-64 rounded-xl border border-[#E7ECF2] bg-white p-2 shadow-xl z-50">
                <div className="border-b border-[#E7ECF2] px-2.5 pb-2 mb-1.5">
                  <div className="text-xs font-semibold text-[#172B45]">{activeUser?.name}</div>
                  <div className="text-[11px] text-[#758397]">{activeUser?.email}</div>
                  <div className="mt-1 inline-block rounded bg-[#078C91]/10 px-2 py-0.5 text-[10px] font-semibold text-[#078C91]">
                    Role: {activeRole?.name}
                  </div>
                </div>
                <div className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#758397]">
                  Switch Active User
                </div>
                <div className="max-h-52 overflow-y-auto space-y-0.5">
                  {users.map((u) => {
                    const role = roles.find((r) => r.id === u.roleId);
                    const isCurrent = u.id === activeUser?.id;
                    return (
                      <button
                        key={u.id}
                        type="button"
                        onClick={() => {
                          switchActiveUser(u.id);
                          setProfileOpen(false);
                        }}
                        className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors ${
                          isCurrent
                            ? 'bg-[#078C91] text-white'
                            : 'text-[#172B45] hover:bg-[#F5F7FA]'
                        }`}
                      >
                        <span className="truncate font-medium">{u.name}</span>
                        <span className="ml-2 shrink-0 text-[10px] opacity-75">{role?.name}</span>
                      </button>
                    );
                  })}
                </div>
                <div className="mt-2 border-t border-[#E7ECF2] pt-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      logoutUser();
                      navigate('/login');
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#E45B5B] hover:bg-[#E45B5B]/10 transition-colors"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Sign out</span>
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
          className="fixed inset-0 z-50 flex items-start justify-center bg-[#0B2038]/55 pt-20 p-4 backdrop-blur-[1px]"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="w-full max-w-xl overflow-hidden rounded-2xl border border-[#E7ECF2] bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-[#E7ECF2] px-4 py-3">
              <Search className="h-4 w-4 text-[#078C91]" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search properties, leads, contacts, deals, projects, brokers..."
                className="w-full bg-transparent text-sm text-[#172B45] placeholder:text-[#758397] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="text-xs text-[#758397] hover:text-[#172B45]"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="rounded-md p-1 text-[#758397] hover:bg-[#F5F7FA]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-96 overflow-y-auto p-2">
              {!searchQuery.trim() ? (
                <div className="px-3 py-6 text-center text-xs text-[#758397]">
                  Type a name, city (Ahmedabad, Gandhinagar, Surat), property code, or deal title.
                </div>
              ) : searchResults.length === 0 ? (
                <div className="px-3 py-8 text-center text-xs text-[#758397]">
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
                      className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left hover:bg-[#F5F7FA] transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-sm font-medium text-[#172B45]">
                          {item.title}
                        </div>
                        <div className="truncate text-xs text-[#758397]">{item.subtitle}</div>
                      </div>
                      <span className="ml-3 shrink-0 rounded-md border border-[#E7ECF2] bg-[#F5F7FA] px-2 py-0.5 text-[11px] font-medium text-[#102B46]">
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
