import React, { useEffect, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Building,
  ChevronDown,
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
  const location = useLocation();
  const [openMenus, setOpenMenus] = useState({});
  const [flyoutId, setFlyoutId] = useState(null);
  const asideRef = React.useRef(null);

  const visibleGroups = NAV_GROUPS.map((group) => ({
    ...group,
    items: group.items
      .map((item) => {
        if (!item.children) {
          return canAccessRoute(item.to, item.module) ? item : null;
        }
        const visibleChildren = item.children.filter((c) => canAccessRoute(c.to, c.module));
        if (visibleChildren.length === 0) return null;
        return { ...item, children: visibleChildren };
      })
      .filter(Boolean),
  })).filter((group) => group.items.length > 0);

  // Auto-expand submenu containing the active route
  useEffect(() => {
    const activeParentIds = {};
    for (const group of NAV_GROUPS) {
      for (const item of group.items) {
        if (item.children?.some((c) => location.pathname === c.to || location.pathname.startsWith(`${c.to}/`))) {
          activeParentIds[item.id] = true;
        }
      }
    }
    if (Object.keys(activeParentIds).length > 0) {
      setOpenMenus((prev) => ({ ...prev, ...activeParentIds }));
    }
    setFlyoutId(null);
  }, [location.pathname]);

  useEffect(() => {
    if (!flyoutId) return undefined;
    const handleOutside = (e) => {
      if (asideRef.current && !asideRef.current.contains(e.target)) {
        setFlyoutId(null);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [flyoutId]);

  const toggleMenu = (id) => {
    setOpenMenus((prev) => ({ ...prev, [id]: !prev[id] }));
  };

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
        <nav
          className={`sidebar-scroll flex-1 px-2.5 py-3 space-y-5 ${
            isCollapsed ? 'overflow-visible' : 'overflow-y-auto'
          }`}
        >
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

                  if (!item.children) {
                    return (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        onClick={() => onCloseMobile?.()}
                        title={isCollapsed ? item.label : undefined}
                        className={({ isActive }) =>
                          `group relative flex items-center gap-3 rounded-lg px-3 py-2 text-[13px] font-medium transition-all focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/30 ${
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
                  }

                  const hasActiveChild = item.children.some(
                    (c) => location.pathname === c.to || location.pathname.startsWith(`${c.to}/`)
                  );
                  const isOpen = !!openMenus[item.id];

                  return (
                    <div key={item.id} className="relative group">
                      <button
                        type="button"
                        onClick={() => {
                          if (isCollapsed) {
                            setFlyoutId((prev) => (prev === item.id ? null : item.id));
                          } else {
                            toggleMenu(item.id);
                          }
                        }}
                        aria-expanded={isOpen}
                        className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-[13px] font-medium transition-all focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/30 ${
                          hasActiveChild
                            ? 'bg-white/[0.09] text-white'
                            : 'text-sidebar-text hover:bg-white/[0.07] hover:text-white'
                        } ${isCollapsed ? 'justify-center px-2' : ''}`}
                      >
                        <span className="flex min-w-0 items-center gap-3">
                          <Icon className={`h-[17px] w-[17px] shrink-0 ${hasActiveChild ? 'text-teal-500' : ''}`} />
                          {!isCollapsed && <span className="truncate">{item.label}</span>}
                        </span>
                        {!isCollapsed && (
                          <ChevronDown
                            className={`h-3.5 w-3.5 shrink-0 text-sidebar-muted transition-transform duration-150 ${
                              isOpen ? 'rotate-180' : ''
                            }`}
                          />
                        )}
                      </button>

                      {/* Expanded Submenu */}
                      <AnimatePresence initial={false}>
                        {!isCollapsed && isOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.18, ease: 'easeOut' }}
                            className="overflow-hidden"
                          >
                            <div className="mt-0.5 ml-4 space-y-0.5 border-l border-white/10 pl-2.5">
                              {item.children.map((child) => (
                                <NavLink
                                  key={child.to}
                                  to={child.to}
                                  onClick={() => onCloseMobile?.()}
                                  className={({ isActive }) =>
                                    `flex items-center rounded-lg px-2.5 py-1.5 text-[12.5px] font-medium transition-all ${
                                      isActive
                                        ? 'bg-gradient-to-r from-teal-600 to-teal-650 text-white shadow-sm'
                                        : 'text-sidebar-muted hover:bg-white/[0.06] hover:text-white'
                                    }`
                                  }
                                >
                                  <span className="truncate">{child.label}</span>
                                </NavLink>
                              ))}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {/* Collapsed Flyout Submenu (hover on desktop, tap on touch tablets) */}
                      {isCollapsed && (
                        <div
                          className={`absolute left-full top-0 z-50 ml-2 min-w-[180px] rounded-lg border border-white/10 bg-navy-900 p-1.5 shadow-xl ${
                            flyoutId === item.id ? 'block' : 'hidden group-hover:block'
                          }`}
                        >
                          <div className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-sidebar-label">
                            {item.label}
                          </div>
                          {item.children.map((child) => (
                            <NavLink
                              key={child.to}
                              to={child.to}
                              className={({ isActive }) =>
                                `block rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                                  isActive
                                    ? 'bg-teal-600 text-white'
                                    : 'text-sidebar-text hover:bg-white/10 hover:text-white'
                                }`
                              }
                            >
                              {child.label}
                            </NavLink>
                          ))}
                        </div>
                      )}
                    </div>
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
        ref={asideRef}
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
