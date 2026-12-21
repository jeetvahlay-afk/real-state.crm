import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ExternalLink, Route as RouteIcon, ShieldCheck } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';
import AccessRestricted from '../../components/common/AccessRestricted';
import { useCRM } from '../../context/CRMContext';
import { PERMISSION_ACTIONS } from '../../constants/crmConfig';
import { NAV_GROUPS, getGroupLeafRoutes } from '../../constants/navigation';
import { APP_ROUTES } from '../../constants/routesConfig';

export default function RolesPage() {
  const navigate = useNavigate();
  const {
    roles,
    users,
    can,
    toggleRolePermission,
    toggleRoleRoute,
    toggleRoleRouteAction,
    getEffectiveRouteActions,
  } = useCRM();
  const [selectedRoleId, setSelectedRoleId] = useState(roles[0]?.id || '');
  const [activeTab, setActiveTab] = useState('permissions'); // 'permissions' | 'routes'

  const allSidebarRoutes = useMemo(
    () =>
      NAV_GROUPS.flatMap((g) =>
        getGroupLeafRoutes(g).map((item) => ({ ...item, groupLabel: g.label }))
      ),
    []
  );

  if (!can('admin', 'view')) {
    return <AccessRestricted />;
  }

  const activeRoleObj = roles.find((r) => r.id === selectedRoleId) || roles[0];

  const roleCanAccessRoute = (role, rt) => {
    const actions = getEffectiveRouteActions(role, rt.path || rt.to, rt.module);
    return actions.includes('view');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Roles & Access"
        actions={
          <div className="inline-flex rounded-lg border border-edge bg-surface p-1">
            <button
              type="button"
              onClick={() => setActiveTab('permissions')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                activeTab === 'permissions'
                  ? 'bg-teal-600 text-white'
                  : 'text-muted hover:text-ink'
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Permissions Matrix ({allSidebarRoutes.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('routes')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                activeTab === 'routes'
                  ? 'bg-teal-600 text-white'
                  : 'text-muted hover:text-ink'
              }`}
            >
              <RouteIcon className="h-3.5 w-3.5" />
              Route Management ({APP_ROUTES.length})
            </button>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Role List */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-1 lg:col-span-4 lg:content-start">
          {roles.map((role) => {
            const count = users.filter((u) => u.roleId === role.id).length;
            const allowedRoutesCount = allSidebarRoutes.filter((item) =>
              roleCanAccessRoute(role, item)
            ).length;
            const isSelected = role.id === activeRoleObj?.id;
            return (
              <button
                key={role.id}
                type="button"
                onClick={() => setSelectedRoleId(role.id)}
                className={`w-full rounded-xl border p-4 text-left transition-all ${
                  isSelected
                    ? 'border-teal-600 bg-surface ring-1 ring-teal-600 shadow-sm'
                    : 'border-edge bg-surface hover:border-teal-600/40'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <ShieldCheck
                      className={`h-4 w-4 ${isSelected ? 'text-teal-600' : 'text-muted'}`}
                    />
                    <span className="font-display text-sm font-bold text-ink">
                      {role.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="rounded-md bg-canvas px-2 py-0.5 text-[11px] font-semibold text-navy-900 tabular-nums">
                      {count} users
                    </span>
                    <span className="rounded-md bg-teal-600/10 px-2 py-0.5 text-[11px] font-semibold text-teal-600 tabular-nums">
                      {allowedRoutesCount} routes
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Right Panel: Per-Route 6-Action Permissions Matrix OR Route Registry */}
        <div className="lg:col-span-8 rounded-xl border border-edge bg-surface overflow-hidden h-fit">
          {activeTab === 'permissions' ? (
            <>
              <div className="border-b border-edge bg-canvas/60 px-5 py-4">
                <h2 className="font-display text-base font-bold text-ink">
                  {activeRoleObj?.name}: Route Permissions Matrix
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-edge bg-canvas/80 text-[11px] font-semibold uppercase text-muted">
                      <th className="px-4 py-3">Sidebar Route</th>
                      {PERMISSION_ACTIONS.map((act) => (
                        <th key={act} className="px-3 py-3 text-center capitalize">
                          {act}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-edge">
                    {NAV_GROUPS.map((group) => (
                      <React.Fragment key={group.id}>
                        <tr className="bg-canvas/70">
                          <td
                            colSpan={PERMISSION_ACTIONS.length + 1}
                            className="px-4 py-2 text-[10px] font-bold uppercase tracking-wider text-muted"
                          >
                            {group.label}
                          </td>
                        </tr>
                        {getGroupLeafRoutes(group).map((item) => {
                          const Icon = item.icon;
                          const granted = getEffectiveRouteActions(
                            activeRoleObj,
                            item.to,
                            item.module
                          );
                          return (
                            <tr key={item.to} className="hover:bg-canvas/40">
                              <td className="px-4 py-2.5">
                                <div className="flex items-center gap-2.5">
                                  <Icon className="h-4 w-4 shrink-0 text-muted" />
                                  <span className="font-medium text-ink">{item.label}</span>
                                </div>
                              </td>
                              {PERMISSION_ACTIONS.map((act) => {
                                const checked = granted.includes(act);
                                return (
                                  <td key={act} className="px-3 py-2.5 text-center">
                                    <input
                                      type="checkbox"
                                      checked={checked}
                                      onChange={() =>
                                        toggleRoleRouteAction(
                                          activeRoleObj.id,
                                          item.to,
                                          item.module,
                                          act
                                        )
                                      }
                                      aria-label={`${activeRoleObj?.name} ${item.label} ${act}`}
                                      className="h-4 w-4 cursor-pointer rounded border-edge accent-teal-600"
                                    />
                                  </td>
                                );
                              })}
                            </tr>
                          );
                        })}
                      </React.Fragment>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <>
              <div className="border-b border-edge bg-canvas/60 px-5 py-4">
                <h2 className="font-display text-base font-bold text-ink">
                  {activeRoleObj?.name}: Protected Route Registry ({APP_ROUTES.length} Routes)
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-edge bg-canvas/80 text-[11px] font-semibold uppercase text-muted">
                      <th className="px-4 py-3">Route Path</th>
                      <th className="px-4 py-3">Page</th>
                      <th className="px-4 py-3">Module Guard</th>
                      <th className="px-4 py-3">Sidebar</th>
                      <th className="px-4 py-3">Access</th>
                      <th className="px-4 py-3 text-right">Open</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-edge">
                    {APP_ROUTES.map((rt) => {
                      const allowed = roleCanAccessRoute(activeRoleObj, rt);
                      const isStaticPath = !rt.path.includes(':');
                      return (
                        <tr key={rt.path} className="hover:bg-canvas/40">
                          <td className="px-4 py-2.5 font-mono text-[11px] font-semibold text-navy-900 whitespace-nowrap">
                            {rt.path}
                          </td>
                          <td className="px-4 py-2.5">
                            <div className="font-semibold text-ink">{rt.title}</div>
                            <div className="text-[11px] text-muted">{rt.group}</div>
                          </td>
                          <td className="px-4 py-2.5">
                            <button
                              type="button"
                              onClick={() =>
                                toggleRolePermission(activeRoleObj.id, rt.module, 'view')
                              }
                              className="rounded border border-edge bg-canvas px-2 py-0.5 text-[11px] font-medium text-ink hover:border-teal-600"
                              title={`Toggle ${rt.module} view permission`}
                            >
                              {rt.module}
                            </button>
                          </td>
                          <td className="px-4 py-2.5">
                            <input
                              type="checkbox"
                              checked={allowed}
                              onChange={() => toggleRoleRoute(activeRoleObj.id, rt.path)}
                              aria-label={`${activeRoleObj?.name} sidebar access for ${rt.title}`}
                              className="h-4 w-4 cursor-pointer rounded border-edge accent-teal-600"
                            />
                          </td>
                          <td className="px-4 py-2.5">
                            <StatusBadge status={allowed ? 'Active' : 'Inactive'} size="xs" />
                          </td>
                          <td className="px-4 py-2.5 text-right">
                            {isStaticPath && allowed ? (
                              <button
                                type="button"
                                onClick={() => navigate(rt.path)}
                                className="inline-flex items-center gap-1 text-[11px] font-semibold text-teal-600 hover:underline"
                              >
                                Visit
                                <ExternalLink className="h-3 w-3" />
                              </button>
                            ) : (
                              <span className="text-[11px] text-muted">
                                {isStaticPath ? 'Restricted' : 'Dynamic'}
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
