import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ExternalLink, Route as RouteIcon, ShieldCheck } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';
import AccessRestricted from '../../components/common/AccessRestricted';
import { useCRM } from '../../context/CRMContext';
import { PERMISSION_ACTIONS, PERMISSION_MODULES } from '../../constants/crmConfig';
import { APP_ROUTES } from '../../constants/routesConfig';

export default function RolesPage() {
  const navigate = useNavigate();
  const { roles, users, can, toggleRolePermission } = useCRM();
  const [selectedRoleId, setSelectedRoleId] = useState(roles[0]?.id || '');
  const [activeTab, setActiveTab] = useState('permissions'); // 'permissions' | 'routes'

  if (!can('admin', 'view')) {
    return <AccessRestricted moduleName="Roles & Route Management" />;
  }

  const activeRoleObj = roles.find((r) => r.id === selectedRoleId) || roles[0];
  const roleCanViewModule = (mod) =>
    (activeRoleObj?.permissions?.[mod] || []).includes('view');

  return (
    <div className="space-y-6">
      <PageHeader
        title="Roles & Access"
        badge={`${roles.length} roles`}
        actions={
          <div className="inline-flex rounded-lg border border-edge bg-white p-1">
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
              Permissions Matrix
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
        <div className="lg:col-span-4 space-y-2.5">
          {roles.map((role) => {
            const count = users.filter((u) => u.roleId === role.id).length;
            const allowedRoutesCount = APP_ROUTES.filter((rt) =>
              (role.permissions?.[rt.module] || []).includes('view')
            ).length;
            const isSelected = role.id === activeRoleObj?.id;
            return (
              <button
                key={role.id}
                type="button"
                onClick={() => setSelectedRoleId(role.id)}
                className={`w-full rounded-xl border p-4 text-left transition-all ${
                  isSelected
                    ? 'border-teal-600 bg-white ring-1 ring-teal-600 shadow-sm'
                    : 'border-edge bg-white hover:border-teal-600/40'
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
                    <span className="rounded-md bg-canvas px-2 py-0.5 text-[11px] font-semibold text-navy-900">
                      {count} users
                    </span>
                    <span className="rounded-md bg-teal-600/10 px-2 py-0.5 text-[11px] font-semibold text-teal-600">
                      {allowedRoutesCount} routes
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Right Panel: Permissions Matrix OR Route Access Table */}
        <div className="lg:col-span-8 rounded-xl border border-edge bg-white overflow-hidden h-fit">
          {activeTab === 'permissions' ? (
            <>
              <div className="border-b border-edge bg-canvas/60 px-5 py-4">
                <h2 className="font-display text-base font-bold text-ink">
                  {activeRoleObj?.name}: Module Permissions Matrix
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-edge bg-canvas/80 text-[11px] font-semibold uppercase text-muted">
                      <th className="px-4 py-3">Module</th>
                      {PERMISSION_ACTIONS.map((act) => (
                        <th key={act} className="px-3 py-3 text-center capitalize">
                          {act}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-edge">
                    {PERMISSION_MODULES.map((mod) => {
                      const granted = activeRoleObj?.permissions?.[mod.id] || [];
                      return (
                        <tr key={mod.id} className="hover:bg-canvas/40">
                          <td className="px-4 py-3 font-medium text-ink">{mod.label}</td>
                          {PERMISSION_ACTIONS.map((act) => {
                            const checked = granted.includes(act);
                            return (
                              <td key={act} className="px-3 py-3 text-center">
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() =>
                                    toggleRolePermission(activeRoleObj.id, mod.id, act)
                                  }
                                  aria-label={`${activeRoleObj.name} ${mod.label} ${act}`}
                                  className="h-4 w-4 cursor-pointer rounded border-edge accent-teal-600"
                                />
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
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
                      <th className="px-4 py-3">Access</th>
                      <th className="px-4 py-3 text-right">Open</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-edge">
                    {APP_ROUTES.map((rt) => {
                      const allowed = roleCanViewModule(rt.module);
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
                              title={`Toggle ${rt.module} view permission for ${activeRoleObj?.name}`}
                            >
                              {rt.module}
                            </button>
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
