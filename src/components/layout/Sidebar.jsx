import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Building,
  ChevronLeft,
  ChevronRight,
  LogOut,
  X,
} from 'lucide-react';
import { NAV_GROUPS } from '../../constants/navigation';
import { useCRM } from '../../context/CRMContext';
import { getInitials } from '../../utils/formatters';

export default function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}) {
  const { activeUser, activeRole, can, logoutUser } = useCRM();
  const navigate = useNavigate();

  const visibleGroups = NAV_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) => can(item.module, 'view')),
  })).filter((group) => group.items.length > 0);

  const sidebarContent = (isMobile = false) => {
    const isCollapsed = !isMobile && collapsed;
    return (
      <div className="flex h-full flex-col bg-[#0B2038] text-white select-none">
        {/* Brand Header */}
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-white/10 px-4">
          <button
            type="button"
            onClick={() => {
              navigate('/dashboard');
              onCloseMobile?.();
            }}
            className="flex items-center gap-2.5 text-left"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#078C91] text-white shadow-sm">
              <Building className="h-5 w-5" />
            </div>
            {!isCollapsed && (
              <div className="min-w-0">
                <div className="font-display text-[15px] font-bold leading-tight tracking-tight text-white">
                  Real Estate CRM
                </div>
                <div className="text-[10px] font-medium tracking-wider text-[#9BB0C5]">
                  Manage · Grow · Close
                </div>
              </div>
            )}
          </button>

          {isMobile ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="rounded-lg p-1.5 text-[#9BB0C5] hover:bg-white/10 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onToggleCollapse}
              title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="hidden lg:flex h-7 w-7 items-center justify-center rounded-md border border-white/10 bg-[#102B46] text-[#9BB0C5] hover:text-white hover:border-white/25 transition-colors"
            >
              {isCollapsed ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <ChevronLeft className="h-4 w-4" />
              )}
            </button>
          )}
        </div>

        {/* Navigation Groups */}
        <nav className="sidebar-scroll flex-1 overflow-y-auto px-2.5 py-3 space-y-5">
          {visibleGroups.map((group) => (
            <div key={group.id}>
              {!isCollapsed && (
                <div className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-wider text-[#7A90A7]">
                  {group.label}
                </div>
              )}
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={() => onCloseMobile?.()}
                      title={isCollapsed ? item.label : undefined}
                      className={({ isActive }) =>
                        `group relative flex items-center gap-3 rounded-lg px-3 py-2 text-[13px] font-medium transition-all ${
                          isActive
                            ? 'bg-gradient-to-r from-[#078C91] to-[#0B6F79] text-white shadow-sm'
                            : 'text-[#C2D0DE] hover:bg-white/[0.07] hover:text-white'
                        } ${isCollapsed ? 'justify-center px-2' : ''}`
                      }
                    >
                      <Icon className="h-[17px] w-[17px] shrink-0" />
                      {!isCollapsed && <span className="truncate">{item.label}</span>}

                      {isCollapsed && (
                        <span className="pointer-events-none absolute left-full z-50 ml-3 hidden whitespace-nowrap rounded-md bg-[#102B46] px-2.5 py-1.5 text-xs font-medium text-white shadow-lg border border-white/10 group-hover:block">
                          {item.label}
                        </span>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Bottom User Profile & Logout */}
        <div className="shrink-0 border-t border-white/10 bg-[#091A2E] p-3">
          {!isCollapsed ? (
            <div className="space-y-2.5">
              <div className="flex items-center gap-2.5 px-1">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#078C91] text-xs font-bold text-white">
                  {getInitials(activeUser?.name)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[13px] font-semibold text-white">
                    {activeUser?.name}
                  </div>
                  <div className="truncate text-[11px] text-[#8FA4BA]">
                    {activeUser?.title || activeRole?.name}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  logoutUser();
                  onCloseMobile?.();
                  navigate('/login');
                }}
                className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] py-1.5 text-xs font-medium text-[#C2D0DE] hover:bg-white/10 hover:text-white transition-colors"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Logout</span>
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2">
              <button
                type="button"
                title="Logout"
                onClick={() => {
                  logoutUser();
                  navigate('/login');
                }}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-[#C2D0DE] hover:bg-white/10 hover:text-white transition-colors"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      <aside
        className={`hidden lg:block shrink-0 transition-all duration-200 ${
          collapsed ? 'w-[72px]' : 'w-[248px]'
        }`}
      >
        <div className="sticky top-0 h-screen">{sidebarContent(false)}</div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#0B2038]/60 backdrop-blur-[1px]"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 h-full w-[264px] shadow-2xl">{sidebarContent(true)}</div>
        </div>
      )}
    </>
  );
}
