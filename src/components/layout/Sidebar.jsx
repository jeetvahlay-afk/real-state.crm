import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Building,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';
import { NAV_GROUPS } from '../../constants/navigation';
import { useCRM } from '../../context/CRMContext';

export default function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}) {
  const { canAccessRoute } = useCRM();
  const navigate = useNavigate();

  const visibleGroups = NAV_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) => canAccessRoute(item.to, item.module)),
  })).filter((group) => group.items.length > 0);

  const sidebarContent = (isMobile = false) => {
    const isCollapsed = !isMobile && collapsed;
    return (
      <div className="flex h-full flex-col bg-navy-950 text-white select-none">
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
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-teal-600 text-white shadow-sm">
              <Building className="h-5 w-5" />
            </div>
            {!isCollapsed && (
              <div className="min-w-0">
                <div className="font-display text-[15px] font-bold leading-tight tracking-tight text-white">
                  SkyVista CRM
                </div>
              </div>
            )}
          </button>

          {isMobile ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="rounded-lg p-1.5 text-sidebar-muted hover:bg-white/10 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onToggleCollapse}
              title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="hidden lg:flex h-7 w-7 items-center justify-center rounded-md border border-white/10 bg-navy-900 text-sidebar-muted hover:text-white hover:border-white/25 transition-colors"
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
                <div className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-wider text-sidebar-label">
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
                            ? 'bg-gradient-to-r from-teal-600 to-teal-650 text-white shadow-sm'
                            : 'text-sidebar-text hover:bg-white/[0.07] hover:text-white'
                        } ${isCollapsed ? 'justify-center px-2' : ''}`
                      }
                    >
                      <Icon className="h-[17px] w-[17px] shrink-0" />
                      {!isCollapsed && <span className="truncate">{item.label}</span>}

                      {isCollapsed && (
                        <span className="pointer-events-none absolute left-full z-50 ml-3 hidden whitespace-nowrap rounded-md bg-navy-900 px-2.5 py-1.5 text-xs font-medium text-white shadow-lg border border-white/10 group-hover:block">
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
      </div>
    );
  };

  return (
    <>
      <aside
        className={`hidden lg:block shrink-0 bg-navy-950 transition-all duration-200 ${
          collapsed ? 'w-[72px]' : 'w-[248px]'
        }`}
      >
        <div className="sticky top-0 h-screen">{sidebarContent(false)}</div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-navy-950/60 backdrop-blur-[1px]"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 h-full w-[264px] shadow-2xl">{sidebarContent(true)}</div>
        </div>
      )}
    </>
  );
}
