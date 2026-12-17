import React, { useMemo, useState } from 'react';
import { Edit2, LogIn, Plus, Search, Trash2, UserPlus } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import AccessRestricted from '../../components/common/AccessRestricted';
import { useCRM } from '../../context/CRMContext';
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
  } = useCRM();

  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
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
      render: (row) => {
        const isCurrent = row.id === activeUser?.id;
        return (
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#102B46] text-[11px] font-bold text-white">
              {getInitials(row.name)}
            </div>
            <div>
              <div className="flex items-center gap-1.5 font-semibold text-[#172B45]">
                <span>{row.name}</span>
                {isCurrent && (
                  <span className="rounded bg-[#078C91]/12 px-1.5 py-0.5 text-[10px] font-semibold text-[#078C91]">
                    You
                  </span>
                )}
              </div>
              <div className="text-[11px] text-[#758397]">{row.email}</div>
            </div>
          </div>
        );
      },
    },
    {
      key: 'title',
      label: 'Title & Dept',
      render: (row) => (
        <div>
          <div className="text-xs font-medium text-[#172B45]">{row.title || '—'}</div>
          <div className="text-[11px] text-[#758397]">{row.department || '—'}</div>
        </div>
      ),
    },
    {
      key: 'teamId',
      label: 'Team',
      render: (row) => (
        <span className="text-xs text-[#758397]">
          {teams.find((t) => t.id === row.teamId)?.name || '—'}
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
          className="h-8 rounded-md border border-[#E7ECF2] bg-[#F5F7FA] px-2 text-xs font-medium text-[#172B45]"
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
          <div className="flex items-center justify-end gap-1">
            {!isCurrent && row.status === 'Active' && (
              <button
                type="button"
                title="Switch session to this user"
                onClick={() => switchActiveUser(row.id)}
                className="rounded-md p-1.5 text-[#078C91] hover:bg-[#078C91]/10"
              >
                <LogIn className="h-4 w-4" />
              </button>
            )}
            <button
              type="button"
              title="Edit user"
              onClick={() => openEditModal(row)}
              className="rounded-md p-1.5 text-[#758397] hover:bg-[#F5F7FA] hover:text-[#172B45]"
            >
              <Edit2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() =>
                updateUser(row.id, { status: row.status === 'Active' ? 'Inactive' : 'Active' })
              }
              className="rounded-md border border-[#E7ECF2] px-2 py-1 text-[11px] font-semibold text-[#172B45] hover:bg-[#F5F7FA]"
            >
              {row.status === 'Active' ? 'Deactivate' : 'Activate'}
            </button>
            {!isCurrent && (
              <button
                type="button"
                title="Delete user"
                onClick={() => setDeleteTarget(row)}
                className="rounded-md p-1.5 text-[#758397] hover:bg-[#E45B5B]/10 hover:text-[#E45B5B]"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="User Management"
        breadcrumbs={[{ label: 'Management', to: '/dashboard' }, { label: 'Users' }]}
        actions={
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#078C91] px-4 py-2 text-xs font-semibold text-white hover:bg-[#06757a]"
          >
            <Plus className="h-4 w-4" />
            Create User
          </button>
        }
      />

      {/* User Summary Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-[#E7ECF2] bg-white p-4">
          <div className="text-xs text-[#758397]">Total CRM Accounts</div>
          <div className="mt-1 font-display text-2xl font-bold text-[#102B46]">{users.length}</div>
        </div>
        <div className="rounded-xl border border-[#E7ECF2] bg-white p-4">
          <div className="text-xs text-[#758397]">Active Users</div>
          <div className="mt-1 font-display text-2xl font-bold text-[#27A66A]">{activeCount}</div>
        </div>
        <div className="rounded-xl border border-[#E7ECF2] bg-white p-4">
          <div className="text-xs text-[#758397]">Core Deal Roles Covered</div>
          <div className="mt-1 font-display text-2xl font-bold text-[#078C91]">
            {dealRolesCovered} / 4
          </div>
          <div className="mt-0.5 text-[11px] text-[#758397]">
            Admin · Sales Agent · Property Mgr · Accountant
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 gap-3 rounded-xl border border-[#E7ECF2] bg-white p-4 sm:grid-cols-4">
        <div className="relative sm:col-span-2">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#758397]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search users by name, email, title, or department..."
            className="h-9 w-full rounded-lg border border-[#E7ECF2] bg-[#F5F7FA]/60 pl-9 pr-3 text-xs focus:border-[#078C91] focus:bg-white focus:outline-none"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="h-9 rounded-lg border border-[#E7ECF2] px-3 text-xs"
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
          className="h-9 rounded-lg border border-[#E7ECF2] px-3 text-xs"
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
        title={editingUser ? `Edit User — ${editingUser.name}` : 'Create Workspace User'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold">Full Name *</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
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
                className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm disabled:bg-[#F5F7FA]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Phone</label>
              <input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+91 98250 12345"
                className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Job Title</label>
              <input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Department</label>
              <input
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
                className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Role</label>
              <select
                value={form.roleId}
                onChange={(e) => setForm({ ...form, roleId: e.target.value })}
                className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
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
                className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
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
                {editingUser ? 'New Password (optional)' : 'Login Password'}
              </label>
              <input
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder={editingUser ? 'Leave blank to keep' : 'Defaults to skyvista2026'}
                className="h-9 w-full rounded-lg border border-[#E7ECF2] px-3 text-sm"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-lg border border-[#E7ECF2] px-4 py-2 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#078C91] px-4 py-2 text-xs font-semibold text-white"
            >
              <UserPlus className="h-4 w-4" />
              {editingUser ? 'Save User' : 'Create User'}
            </button>
          </div>
        </form>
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
