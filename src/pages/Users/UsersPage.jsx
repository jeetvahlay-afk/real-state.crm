import React, { useMemo, useState } from 'react';
import { Edit2, LogIn, Plus, Power, RotateCcw, Search, ShieldCheck, Trash2, UserPlus } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/common/DataTable';
import RowActionsMenu from '../../components/common/RowActionsMenu';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import AccessRestricted from '../../components/common/AccessRestricted';
import { useCRM } from '../../context/CRMContext';
import { PERMISSION_ACTIONS } from '../../constants/crmConfig';
import { NAV_GROUPS, getGroupLeafRoutes } from '../../constants/navigation';
import { getInitials } from '../../utils/formatters';

export default function UsersPage() {
  const {
    users,
    roles,
    teams,
    activeUser,
    can,
    inviteUser,
    updateUser,
    deleteUser,
    switchActiveUser,
    getEffectiveUserRouteActions,
    toggleUserRouteAction,
    resetUserRoutePermissions,
  } = useCRM();

  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [rightsUserId, setRightsUserId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    title: 'Property Advisor',
    department: 'Sales',
    roleId: roles[3]?.id || roles[0]?.id,
    teamId: teams[0]?.id || '',
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== 'All' && u.roleId !== roleFilter) return false;
      if (statusFilter !== 'All' && u.status !== statusFilter) return false;
      if (!q) return true;
      return (
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.department || '').toLowerCase().includes(q) ||
        (u.title || '').toLowerCase().includes(q)
      );
    });
  }, [users, query, roleFilter, statusFilter]);

  if (!can('admin', 'view')) {
    return <AccessRestricted moduleName="User Management" />;
  }

  const openCreateModal = () => {
    setEditingUser(null);
    setForm({
      name: '',
      email: '',
      phone: '',
      password: '',
      title: 'Property Advisor',
      department: 'Sales',
      roleId: roles[3]?.id || roles[0]?.id,
      teamId: teams[0]?.id || '',
    });
    setModalOpen(true);
  };

  const openEditModal = (user) => {
    setEditingUser(user);
    setForm({
      name: user.name,
      email: user.email,
      phone: user.phone || '',
      password: '',
      title: user.title || 'Property Advisor',
      department: user.department || 'Sales',
      roleId: user.roleId,
      teamId: user.teamId || teams[0]?.id || '',
    });
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) return;

    if (editingUser) {
      const updates = {
        name: form.name.trim(),
        phone: form.phone.trim(),
        title: form.title.trim(),
        department: form.department.trim(),
        roleId: form.roleId,
        teamId: form.teamId,
      };
      if (form.password.trim().length >= 4) {
        updates.password = form.password.trim();
      }
      updateUser(editingUser.id, updates);
      setModalOpen(false);
    } else {
      const created = inviteUser(form);
      if (!created) return;
      setModalOpen(false);
    }
  };

  const activeCount = users.filter((u) => u.status === 'Active').length;
  const dealRolesCovered = ['role-super-admin', 'role-sales-agent', 'role-property-manager', 'role-accountant'].filter(
    (rid) => users.some((u) => u.roleId === rid && u.status === 'Active')
  ).length;

  const columns = [
    {
      key: 'name',
      label: 'User',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-navy-900 text-[11px] font-bold text-white">
            {getInitials(row.name)}
          </div>
          <div>
            <div className="font-semibold text-ink">{row.name}</div>
            <div className="text-[11px] text-muted">{row.email}</div>
          </div>
        </div>
      ),
    },
    {
      key: 'title',
      label: 'Title & Dept',
      render: (row) => (
        <div>
          <div className="text-xs font-medium text-ink">{row.title || '-'}</div>
          <div className="text-[11px] text-muted">{row.department || '-'}</div>
        </div>
      ),
    },
    {
      key: 'teamId',
      label: 'Team',
      render: (row) => (
        <span className="text-xs text-muted">
          {teams.find((t) => t.id === row.teamId)?.name || '-'}
        </span>
      ),
    },
    {
      key: 'roleId',
      label: 'Assigned Role',
      render: (row) => (
        <select
          value={row.roleId}
          onChange={(e) => updateUser(row.id, { roleId: e.target.value })}
          className="h-8 rounded-md border border-edge bg-canvas px-2 text-xs font-medium text-ink"
        >
          {roles.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <StatusBadge status={row.status} size="xs" />,
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (row) => {
        const isCurrent = row.id === activeUser?.id;
        return (
          <RowActionsMenu
            actions={[
              !isCurrent &&
                row.status === 'Active' && {
                  label: 'Switch session',
                  icon: LogIn,
                  variant: 'teal',
                  onClick: () => switchActiveUser(row.id),
                },
              {
                label: 'Rights & Routes',
                icon: ShieldCheck,
                variant: 'teal',
                onClick: () => setRightsUserId(row.id),
              },
              {
                label: 'Edit user',
                icon: Edit2,
                onClick: () => openEditModal(row),
              },
              {
                label: row.status === 'Active' ? 'Deactivate' : 'Activate',
                icon: Power,
                onClick: () =>
                  updateUser(row.id, {
                    status: row.status === 'Active' ? 'Inactive' : 'Active',
                  }),
              },
              !isCurrent && {
                label: 'Delete user',
                icon: Trash2,
                variant: 'danger',
                onClick: () => setDeleteTarget(row),
              },
            ]}
          />
        );
      },
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Users"
        badge={`${filtered.length} of ${users.length}`}
        actions={
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700"
          >
            <Plus className="h-4 w-4" />
            Create User
          </button>
        }
      />

      {/* User Summary Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-edge bg-white p-4">
          <div className="text-xs text-muted">Total CRM Accounts</div>
          <div className="mt-1 font-display text-2xl font-bold text-navy-900">{users.length}</div>
        </div>
        <div className="rounded-xl border border-edge bg-white p-4">
          <div className="text-xs text-muted">Active Users</div>
          <div className="mt-1 font-display text-2xl font-bold text-success">{activeCount}</div>
        </div>
        <div className="rounded-xl border border-edge bg-white p-4">
          <div className="text-xs text-muted">Core Deal Roles Covered</div>
          <div className="mt-1 font-display text-2xl font-bold text-teal-600 tabular-nums">
            {dealRolesCovered} / 4
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 gap-3 rounded-xl border border-edge bg-white p-4 sm:grid-cols-4">
        <div className="relative sm:col-span-2">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search users by name, email, title, or department..."
            className="h-9 w-full rounded-lg border border-edge bg-canvas/60 pl-9 pr-3 text-xs focus:border-teal-600 focus:bg-white focus:outline-none"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="h-9 rounded-lg border border-edge px-3 text-xs"
        >
          <option value="All">All Roles</option>
          {roles.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-9 rounded-lg border border-edge px-3 text-xs"
        >
          <option value="All">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>
      </div>

      <DataTable data={filtered} columns={columns} />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingUser ? `Edit User: ${editingUser.name}` : 'Create Workspace User'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold">Full Name *</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="h-9 w-full rounded-lg border border-edge px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Work Email *</label>
              <input
                type="email"
                required
                disabled={!!editingUser}
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="h-9 w-full rounded-lg border border-edge px-3 text-sm disabled:bg-canvas"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Phone</label>
              <input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="h-9 w-full rounded-lg border border-edge px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Job Title</label>
              <input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="h-9 w-full rounded-lg border border-edge px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Department</label>
              <input
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
                className="h-9 w-full rounded-lg border border-edge px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Role</label>
              <select
                value={form.roleId}
                onChange={(e) => setForm({ ...form, roleId: e.target.value })}
                className="h-9 w-full rounded-lg border border-edge px-3 text-sm"
              >
                {roles.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Team</label>
              <select
                value={form.teamId}
                onChange={(e) => setForm({ ...form, teamId: e.target.value })}
                className="h-9 w-full rounded-lg border border-edge px-3 text-sm"
              >
                {teams.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">
                Password
              </label>
              <input
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="h-9 w-full rounded-lg border border-edge px-3 text-sm"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-lg border border-edge px-4 py-2 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white"
            >
              <UserPlus className="h-4 w-4" />
              {editingUser ? 'Save User' : 'Create User'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={!!rightsUserId}
        onClose={() => setRightsUserId(null)}
        title={`Rights & Routes: ${users.find((u) => u.id === rightsUserId)?.name || ''}`}
        size="xl"
        footer={
          <>
            <button
              type="button"
              onClick={() => rightsUserId && resetUserRoutePermissions(rightsUserId)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-edge bg-surface px-3.5 py-2 text-xs font-semibold text-ink hover:bg-canvas"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset to Role Default
            </button>
            <button
              type="button"
              onClick={() => setRightsUserId(null)}
              className="rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700"
            >
              Done
            </button>
          </>
        }
      >
        {(() => {
          const targetUser = users.find((u) => u.id === rightsUserId);
          if (!targetUser) return null;
          const targetRole = roles.find((r) => r.id === targetUser.roleId);
          return (
            <div className="overflow-x-auto rounded-lg border border-edge">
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
                        const isCustom = Array.isArray(targetUser.routePermissions?.[item.to]);
                        const granted = getEffectiveUserRouteActions(
                          targetUser,
                          targetRole,
                          item.to,
                          item.module
                        );
                        return (
                          <tr key={item.to} className="hover:bg-canvas/40">
                            <td className="px-4 py-2.5">
                              <div className="flex items-center gap-2">
                                <Icon className="h-4 w-4 shrink-0 text-muted" />
                                <span className="font-medium text-ink">{item.label}</span>
                                {isCustom && (
                                  <span className="rounded bg-teal-600/12 px-1.5 py-0.5 text-[10px] font-semibold text-teal-600">
                                    Custom
                                  </span>
                                )}
                              </div>
                            </td>
                            {PERMISSION_ACTIONS.map((act) => (
                              <td key={act} className="px-3 py-2.5 text-center">
                                <input
                                  type="checkbox"
                                  checked={granted.includes(act)}
                                  onChange={() =>
                                    toggleUserRouteAction(
                                      targetUser.id,
                                      item.to,
                                      item.module,
                                      act
                                    )
                                  }
                                  aria-label={`${targetUser.name} ${item.label} ${act}`}
                                  className="h-4 w-4 cursor-pointer rounded border-edge accent-teal-600"
                                />
                              </td>
                            ))}
                          </tr>
                        );
                      })}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          );
        })()}
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteUser(deleteTarget.id)}
        title="Delete User"
        message={`Remove ${deleteTarget?.name} (${deleteTarget?.email}) from CRM users?`}
        confirmLabel="Delete User"
      />
    </div>
  );
}
